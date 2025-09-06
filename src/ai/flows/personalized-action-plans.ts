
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
  type: z.enum(['Video', 'Article', 'Course', 'Book', 'Podcast', 'Newsletter']).describe("The type of resource."),
  url: z.string().url().describe("A relevant URL for the resource."),
  thumbnailUrl: z.string().url().optional().describe("A URL for a relevant thumbnail image, especially for videos. For video resources, you **must** provide a valid 'thumbnailUrl'. A standard YouTube format is 'https://img.youtube.com/vi/<VIDEO_ID>/hqdefault.jpg'. Do not provide a thumbnail if you cannot find a valid one. For other resource types, you can omit the thumbnail field."),
});

const GenerateActionPlanOutputSchema = z.object({
  actionPlan: z
    .array(z.string())
    .describe('A list of granular, actionable sub-tasks tailored to the user. Each primary task should be broken down into 2-3 smaller steps.'),
  learningResources: z
    .array(LearningResourceSchema)
    .describe('A list of **exactly 7** recommended learning resources: 2 YouTube Videos, 2 Articles/Blogs, 1 Book, 1 Online Course, and 1 relevant Podcast or Newsletter.'),
});
export type GenerateActionPlanOutput = z.infer<typeof GenerateActionPlanOutputSchema>;

export async function generateActionPlan(input: GenerateActionPlanInput): Promise<GenerateActionPlanOutput> {
  return generateActionPlanFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateActionPlanPrompt',
  input: {schema: GenerateActionPlanInputSchema},
  output: {schema: GenerateActionPlanOutputSchema},
  prompt: `You are a career advisor. Your goal is to create a personalized action plan for a student.

Analyze the user's request based on the following framework:
- **Goal/Objective:** Achieve the milestone: "{{{milestone}}}"
- **Current Situation:** The user is a student, described as: "{{{userProfile}}}"
- **Preferences/Values:** As a student, they likely value clear, actionable steps and high-quality, accessible learning materials.
- **Potential Obstacles:** They may have limited experience, making the milestone seem daunting.

Based on this analysis, generate:
1.  **Action Plan**: A list of specific, granular sub-tasks. Break down larger action items into smaller, more manageable steps to reduce obstacles and make it easy for the student to start.
2.  **Learning Resources**: A curated list of **exactly 7 learning resources**, distributed as follows:
    - 2 YouTube Videos
    - 2 Articles or Blog Posts
    - 1 Book
    - 1 Online Course
    - 1 Podcast or Newsletter

**Resource Quality Guidelines:**
- Prioritize resources published in the last 2-3 years to ensure they are current.
- Choose content from reputable, well-known creators or institutions.
- For YouTube videos, suggest popular ones with high engagement, which indicates quality and availability.
- Provide direct, valid, and publicly accessible URLs for all resources.
- For video resources, you **must** provide a valid 'thumbnailUrl'. A standard YouTube format is 'https://img.youtube.com/vi/<VIDEO_ID>/hqdefault.jpg'. Do not suggest a video if you cannot find a valid thumbnail for it.
  `,
  config: {
    safetySettings: [
        {
            category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
            threshold: 'BLOCK_NONE',
        },
        {
            category: 'HARM_CATEGORY_HARASSMENT',
            threshold: 'BLOCK_NONE',
        },
    ]
  }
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
