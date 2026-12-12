import 'dotenv/config';
import express from 'express';
import {
  agent,
  extractFinalResponseText,
  logAgentToolCalls,
} from './agent.js';

const app = express();

app.use(express.json());

function redactSensitiveData(value, key = '') {
  if (
    /(api.?key|token|secret|password|authorization|credential)/i.test(key)
  ) {
    return '[REDACTED]';
  }

  if (typeof value === 'string') {
    return [process.env.GEMINI_API_KEY, process.env.TAVILY_API_KEY]
      .filter(Boolean)
      .reduce(
        (redacted, secret) => redacted.split(secret).join('[REDACTED]'),
        value,
      );
  }

  if (Array.isArray(value)) {
    return value.map((item) => redactSensitiveData(item));
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([entryKey, entryValue]) => [
        entryKey,
        redactSensitiveData(entryValue, entryKey),
      ]),
    );
  }

  return value;
}

function serializeForLogging(value) {
  try {
    return JSON.stringify(redactSensitiveData(value));
  } catch {
    return '[unserializable]';
  }
}

function getErrorDetails(error) {
  return redactSensitiveData({
    name: error?.name ?? 'Error',
    message: error?.message ?? String(error),
    status:
      error?.status ??
      error?.statusCode ??
      error?.response?.status ??
      null,
    code: error?.code ?? error?.response?.data?.error?.code ?? null,
  });
}

function getLastAIMessageStructure(result) {
  const messages = Array.isArray(result?.messages)
    ? result.messages
    : Array.isArray(result)
      ? result
      : result?.type === 'ai' ||
          result?.role === 'assistant' ||
          (typeof result?.getType === 'function' && result.getType() === 'ai')
        ? [result]
        : [];
  const lastAIMessage = [...messages]
    .reverse()
    .find(
      (message) =>
        message?.type === 'ai' ||
        message?.role === 'assistant' ||
        (typeof message?.getType === 'function' &&
          message.getType() === 'ai'),
    );

  if (!lastAIMessage) {
    return null;
  }

  return serializeForLogging({
    type: lastAIMessage.type ?? lastAIMessage.getType?.() ?? null,
    role: lastAIMessage.role ?? null,
    content: lastAIMessage.content,
    tool_calls: lastAIMessage.tool_calls,
    additional_kwargs: lastAIMessage.additional_kwargs,
    response_metadata: lastAIMessage.response_metadata,
  });
}

function logRequestFailure(error, result) {
  console.error('[shopping/chat] Request failed:', getErrorDetails(error));
  if (result !== undefined) {
    console.error(
      '[shopping/chat] Last AI message structure:',
      getLastAIMessageStructure(result),
    );
  }
}

app.post('/shopping/chat', async (req, res) => {
  const { prompt } = req.body ?? {};

  if (typeof prompt !== 'string' || !prompt.trim()) {
    return res.status(400).json({ error: 'prompt must be a non-empty string.' });
  }

  try {
    const result = await agent.invoke({
      messages: [{ role: 'user', content: prompt.trim() }],
    });
    logAgentToolCalls(result.messages);

    const finalText = extractFinalResponseText(result);
    if (!finalText) {
      const error = Object.assign(
        new Error('No final response text was returned by the agent.'),
        { name: 'EmptyResponseError', status: 502, code: 'EMPTY_RESPONSE' },
      );
      logRequestFailure(error, result);
      return res.status(502).json({ error: 'Unable to process the request.' });
    }

    return res.status(200).json({ response: finalText });
  } catch (error) {
    logRequestFailure(error);
    return res.status(502).json({ error: 'Unable to process the request.' });
  }
});

const port = process.env.PORT || 3006;
app.listen(port, () => {
  console.log(`Shopping advisor server listening on port ${port}`);
});
