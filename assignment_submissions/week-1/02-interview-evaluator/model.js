import 'dotenv/config';
import { ChatGoogle } from '@langchain/google';

const missingEnvironmentVariables = ['GEMINI_API_KEY', 'GEMINI_MODEL'].filter(
  (variable) => !process.env[variable],
);

if (missingEnvironmentVariables.length > 0) {
  throw new Error(
    `Missing required environment variable(s): ${missingEnvironmentVariables.join(', ')}`,
  );
}

export const llm = new ChatGoogle({
  model: process.env.GEMINI_MODEL,
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.2,
});
