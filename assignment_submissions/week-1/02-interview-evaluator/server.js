import 'dotenv/config';
import express from 'express';
import { llm as model } from './model.js';
import { buildEvaluationMessages } from './prompt.js';

const app = express();

app.use(express.json());

app.post('/interview/evaluate', async (req, res) => {
  const {
    topic,
    difficulty,
    question,
    candidateAnswer,
    referenceAnswer,
  } = req.body ?? {};

  if (
    typeof topic !== 'string' ||
    !topic.trim() ||
    typeof difficulty !== 'string' ||
    !difficulty.trim() ||
    typeof question !== 'string' ||
    !question.trim() ||
    typeof candidateAnswer !== 'string' ||
    !candidateAnswer.trim() ||
    (referenceAnswer !== undefined &&
      (typeof referenceAnswer !== 'string' || !referenceAnswer.trim()))
  ) {
    return res.status(400).json({
      error:
        'topic, difficulty, question, and candidateAnswer must be non-empty strings; referenceAnswer, when provided, must also be a non-empty string.',
    });
  }

  try {
    const messages = buildEvaluationMessages({
      topic: topic.trim(),
      difficulty: difficulty.trim(),
      question: question.trim(),
      candidateAnswer: candidateAnswer.trim(),
      ...(referenceAnswer !== undefined
        ? { referenceAnswer: referenceAnswer.trim() }
        : {}),
    });
    const result = await model.invoke(messages);
    const content = result?.content;
    const text =
      typeof content === 'string'
        ? content.trim()
        : Array.isArray(content)
          ? content
              .filter(
                (block) =>
                  block &&
                  typeof block === 'object' &&
                  block.type === 'text' &&
                  typeof block.text === 'string',
              )
              .map((block) => block.text)
              .join('')
              .trim()
          : '';

    if (!text) {
      return res.status(502).json({ error: 'Unable to evaluate the answer.' });
    }

    return res.status(200).json({ response: text });
  } catch {
    return res.status(502).json({ error: 'Unable to evaluate the answer.' });
  }
});

const port = process.env.PORT || 3002;
app.listen(port, () => {
  console.log(`Interview evaluator listening on port ${port}`);
});
