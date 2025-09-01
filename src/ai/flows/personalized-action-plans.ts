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

const LearningResourceSchema = z.object({
  title: z.string().describe("The title of the learning resource."),
  type: z.enum(['Video', 'Article', 'Course', 'Book']).describe("The type of resource."),
  url: z.string().url().describe("A relevant URL for the resource."),
  thumbnailUrl: z.string().url().optional().describe("A URL for a relevant thumbnail image, especially for videos."),
});

const GenerateActionPlanOutputSchema = z.object({
  actionPlan: z
    .array(z.string())
    .describe('A list of actionable sub-tasks tailored to the user.'),
  learningResources: z
    .array(LearningResourceSchema)
    .describe('A list of 2-3 recommended learning resources (videos, articles, courses) to help the user achieve the milestone.'),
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

  Additionally, suggest 2-3 high-quality, relevant learning resources (like popular YouTube videos, seminal articles, or well-regarded online courses) that would help the user with this milestone. For each resource, provide a title, its type, and a valid URL. Only suggest popular resources with valid, publicly accessible URLs.

  For video resources, please also provide a valid 'thumbnailUrl'. You must verify the thumbnail URL is correct. YouTube thumbnails often follow a standard format like 'https://img.youtube.com/vi/<VIDEO_ID>/hqdefault.jpg'. For other resource types, you can omit the thumbnail field.

  User Profile: {{{userProfile}}}
  Milestone: {{{milestone}}}
  `,
  config: {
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
