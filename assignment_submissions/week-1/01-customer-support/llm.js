import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';

const missingEnvironmentVariables = ['GEMINI_API_KEY', 'GEMINI_MODEL'].filter(
  (variable) => !process.env[variable],
);

if (missingEnvironmentVariables.length > 0) {
  throw new Error(
    `Missing required environment variable(s): ${missingEnvironmentVariables.join(', ')}`,
  );
}

export const genAI = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export const GEMINI_MODEL = process.env.GEMINI_MODEL;
