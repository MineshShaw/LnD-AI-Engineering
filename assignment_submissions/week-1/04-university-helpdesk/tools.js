import { tool } from 'langchain';
import { z } from 'zod';
import { findUniversityInformation } from './data.js';

export const getUniversityInformationTool = tool(
  async ({ topic }) => {
    console.log(`[get_university_information] Requested topic: ${topic}`);
    const result = findUniversityInformation(topic);
    console.log(
      `[get_university_information] Record found: ${result.found}`,
    );
    return JSON.stringify(result);
  },
  {
    name: 'get_university_information',
    description:
      'Retrieves official internal university policies for a given topic: attendance, examination, fees, library, assignments, or scholarship.',
    schema: z.object({
      topic: z
        .string()
        .trim()
        .min(1)
        .describe(
          'The university policy topic to look up, such as attendance, examination, fees, library, assignments, or scholarship.',
        ),
    }),
  },
);
