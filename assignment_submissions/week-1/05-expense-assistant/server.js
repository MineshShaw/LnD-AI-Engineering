import 'dotenv/config';
import express from 'express';
import { agent, extractFinalResponseText } from './agent.js';

const app = express();

app.use(express.json());

function redactApiKey(value) {
  const apiKey = process.env.GEMINI_API_KEY;
  return typeof value === 'string' && apiKey
    ? value.replaceAll(apiKey, '[REDACTED]')
    : value;
}

function serializeForLogging(value) {
  try {
    return redactApiKey(JSON.stringify(value));
  } catch {
    return '[unserializable]';
  }
}

function getErrorDetails(error) {
  return {
    name: redactApiKey(error?.name ?? 'Error'),
    message: redactApiKey(error?.message ?? String(error)),
    status:
      error?.status ??
      error?.statusCode ??
      error?.response?.status ??
      null,
    code: redactApiKey(
      error?.code ?? error?.response?.data?.error?.code ?? null,
    ),
  };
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

  return {
    type: lastAIMessage.type ?? lastAIMessage.getType?.() ?? null,
    role: lastAIMessage.role ?? null,
    content: serializeForLogging(lastAIMessage.content),
    tool_calls: serializeForLogging(lastAIMessage.tool_calls),
    additional_kwargs: serializeForLogging(lastAIMessage.additional_kwargs),
    response_metadata: serializeForLogging(lastAIMessage.response_metadata),
  };
}

function logRequestFailure(error, result) {
  console.error('[expenses/chat] Request failed:', getErrorDetails(error));
  if (result !== undefined) {
    console.error(
      '[expenses/chat] Last AI message structure:',
      getLastAIMessageStructure(result),
    );
  }
}

app.post('/expenses/chat', async (req, res) => {
  const { prompt, authorizeAddExpense } = req.body ?? {};

  if (
    typeof prompt !== 'string' ||
    !prompt.trim() ||
    (authorizeAddExpense !== undefined &&
      typeof authorizeAddExpense !== 'boolean')
  ) {
    return res.status(400).json({
      error:
        'prompt must be a non-empty string and authorizeAddExpense, when provided, must be a boolean.',
    });
  }

  const authorization = authorizeAddExpense ?? false;

  try {
    const result = await agent.invoke(
      { messages: [{ role: 'user', content: prompt.trim() }] },
      { configurable: { authorizeAddExpense: authorization } },
    );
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

const port = process.env.PORT || 3005;
app.listen(port, () => {
  console.log(`Expense assistant server listening on port ${port}`);
});
