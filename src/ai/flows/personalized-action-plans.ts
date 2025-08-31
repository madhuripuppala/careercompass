'use server';

/**
 * @fileOverview A flow that generates personalized action plans for a given milestone based on the user's profile.
 *
 * - generateActionPlan - A function that generates a personalized action plan for a milestone.
 * - GenerateActionPlanInput - The input type for the generateActionPlan function.
 * - GenerateActionPlanOutput - The return type for the generateActionPlan function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateActionPlanInputSchema = z.object({
  milestone: z.string().describe('The high-level milestone to personalize.'),
  userProfile: z
    .string()
    .describe('The user profile context, including skills, interests, and experience.'),
});
export type GenerateActionPlanInput = z.infer<typeof GenerateActionPlanInputSchema>;

const GenerateActionPlanOutputSchema = z.object({
  actionPlan: z
    .array(z.string())
    .describe('A list of actionable sub-tasks tailored to the user.'),
});
export type GenerateActionPlanOutput = z.infer<typeof GenerateActionPlanOutputSchema>;

export async function generateActionPlan(input: GenerateActionPlanInput): Promise<GenerateActionPlanOutput> {
  return generateActionPlanFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateActionPlanPrompt',
  input: {schema: GenerateActionPlanInputSchema},
  output: {schema: GenerateActionPlanOutputSchema},
  prompt: `You are a career advisor helping students break down large milestones into actionable steps.

  Based on the user's profile and the selected milestone, generate a list of specific, actionable sub-tasks that the user can follow to achieve the milestone.

  User Profile: {{{userProfile}}}
  Milestone: {{{milestone}}}

  Action Plan:
  `,config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});

const generateActionPlanFlow = ai.defineFlow(
  {
    name: 'generateActionPlanFlow',
    inputSchema: GenerateActionPlanInputSchema,
    outputSchema: GenerateActionPlanOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
