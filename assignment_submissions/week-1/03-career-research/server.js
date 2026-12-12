import 'dotenv/config';
import express from 'express';
import {
  agent,
  extractFinalResponseText,
  logAgentToolCalls,
} from './agent.js';

const app = express();

app.use(express.json());

app.post('/career/analyze', async (req, res) => {
  const {
    targetRole,
    experienceLevel,
    location,
    currentSkills,
    weeksAvailable,
  } = req.body ?? {};

  if (
    typeof targetRole !== 'string' ||
    !targetRole.trim() ||
    typeof experienceLevel !== 'string' ||
    !experienceLevel.trim() ||
    typeof location !== 'string' ||
    !location.trim() ||
    !Array.isArray(currentSkills) ||
    !currentSkills.every(
      (skill) => typeof skill === 'string' && skill.trim().length > 0,
    ) ||
    (weeksAvailable !== undefined &&
      (!Number.isInteger(weeksAvailable) || weeksAvailable < 1))
  ) {
    return res.status(400).json({
      error:
        'targetRole, experienceLevel, and location must be non-empty strings; currentSkills must be an array of non-empty strings; weeksAvailable, when provided, must be a positive integer.',
    });
  }

  const roadmapWeeks = weeksAvailable ?? 4;
  const skillsText = currentSkills.length
    ? currentSkills.map((skill) => `- ${skill.trim()}`).join('\n')
    : '- None provided (beginner profile)';
  const userPrompt = `Analyze this student profile for current career opportunities and skill development.

Target role: ${targetRole.trim()}
Current skills:
${skillsText}
Experience level: ${experienceLevel.trim()}
Location: ${location.trim()}
Roadmap duration: ${roadmapWeeks} weeks`;

  try {
    const result = await agent.invoke({
      messages: [{ role: 'user', content: userPrompt }],
    });
    logAgentToolCalls(result.messages);

    const finalText = extractFinalResponseText(result);
    if (!finalText) {
      return res.status(502).json({ error: 'Unable to analyze the career profile.' });
    }

    return res.status(200).json({ response: finalText });
  } catch {
    return res.status(502).json({ error: 'Unable to analyze the career profile.' });
  }
});

const port = process.env.PORT || 3003;
app.listen(port, () => {
  console.log(`Career research server listening on port ${port}`);
});
