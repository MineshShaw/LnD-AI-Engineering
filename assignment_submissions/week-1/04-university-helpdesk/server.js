import 'dotenv/config';
import express from 'express';
import { agent, extractFinalResponseText } from './agent.js';

const app = express();

app.use(express.json());

app.post('/helpdesk/chat', async (req, res) => {
  const { prompt } = req.body ?? {};

  if (typeof prompt !== 'string' || !prompt.trim()) {
    return res.status(400).json({ error: 'prompt must be a non-empty string.' });
  }

  try {
    const result = await agent.invoke({
      messages: [{ role: 'user', content: prompt.trim() }],
    });
    const finalText = extractFinalResponseText(result);

    if (!finalText) {
      return res.status(502).json({ error: 'Unable to process the request.' });
    }

    return res.status(200).json({ response: finalText });
  } catch {
    return res.status(502).json({ error: 'Unable to process the request.' });
  }
});

const port = process.env.PORT || 3004;
app.listen(port, () => {
  console.log(`University helpdesk server listening on port ${port}`);
});
