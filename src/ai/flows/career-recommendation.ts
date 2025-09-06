
'use server';

/**
 * @fileOverview A flow that generates a career recommendation based on a user's quiz answers.
 *
 * - recommendCareer - A function that provides a personalized career recommendation.
 * - RecommendCareerInput - The input type for the recommendCareer function.
 * - RecommendCareerOutput - The return type for the recommendCareer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { careers } from '@/lib/data';

const RecommendCareerInputSchema = z.object({
  goals: z.string().describe("The user's career goals and objectives."),
  situation: z.string().describe("The user's current situation, including skills and constraints."),
  preferences: z.string().describe("The user's work preferences and values."),
  obstacles: z.string().describe("The user's challenges and obstacles."),
});
export type RecommendCareerInput = z.infer<typeof RecommendCareerInputSchema>;

const RecommendCareerOutputSchema = z.object({
  careerId: z.string().describe('The unique ID of the recommended career (e.g., "software-engineer").'),
});
export type RecommendCareerOutput = z.infer<typeof RecommendCareerOutputSchema>;

export async function recommendCareer(input: RecommendCareerInput): Promise<RecommendCareerOutput> {
  return recommendCareerFlow(input);
}

const availableCareers = careers.map(c => ({ id: c.id, title: c.title, description: c.description }));

const prompt = ai.definePrompt({
  name: 'recommendCareerPrompt',
  input: {schema: RecommendCareerInputSchema},
  output: {schema: RecommendCareerOutputSchema},
  prompt: `You are an expert career advisor. Your goal is to recommend a single, best-fit career for a student based on their answers to a discovery quiz.

Analyze the user's profile using the following framework:
- **Goals/Objectives:** {{{goals}}}
- **Current Situation (Skills, Resources, Constraints):** {{{situation}}}
- **Preferences/Values:** {{{preferences}}}
- **Obstacles/Challenges:** {{{obstacles}}}

Available career paths to choose from:
${JSON.stringify(availableCareers, null, 2)}

Based on a holistic analysis of the user's profile, select the most suitable career ID from the list above. Only return the 'careerId'.`,
});

const recommendCareerFlow = ai.defineFlow(
  {
    name: 'recommendCareerFlow',
    inputSchema: RecommendCareerInputSchema,
    outputSchema: RecommendCareerOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
