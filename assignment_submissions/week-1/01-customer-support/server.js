import 'dotenv/config';
import express from 'express';
import { genAI as ai, GEMINI_MODEL } from './llm.js';
import { ALLOWED_TONES, buildSupportPrompt } from './prompt.js';

const app = express();

app.use(express.json());

app.post('/support/reply', async (req, res) => {
  const { customerName, complaint, tone } = req.body ?? {};

  if (
    typeof customerName !== 'string' ||
    !customerName.trim() ||
    typeof complaint !== 'string' ||
    !complaint.trim() ||
    typeof tone !== 'string' ||
    !tone.trim()
  ) {
    return res.status(400).json({
      error: 'customerName, complaint, and tone must be non-empty strings.',
    });
  }

  const normalizedTone = tone.trim().toLowerCase();
  if (!ALLOWED_TONES.includes(normalizedTone)) {
    return res.status(400).json({
      error: `tone must be one of: ${ALLOWED_TONES.join(', ')}.`,
    });
  }

  try {
    const prompt = buildSupportPrompt({
      customerName: customerName.trim(),
      complaint: complaint.trim(),
      tone: normalizedTone,
    });
    const result = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
    });
    const text = result.text?.trim();

    if (!text) {
      return res.status(502).json({ error: 'Unable to generate a support reply.' });
    }

    return res.status(200).json({ response: text });
  } catch {
    return res.status(502).json({ error: 'Unable to generate a support reply.' });
  }
});

const port = process.env.PORT || 3001;
app.listen(port, () => {
  console.log(`Customer support server listening on port ${port}`);
});
