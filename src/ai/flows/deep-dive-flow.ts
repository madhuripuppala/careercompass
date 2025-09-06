
'use server';

/**
 * @fileOverview A flow that generates a detailed, step-by-step plan for a single task.
 *
 * - deepDiveOnTask - A function that provides a detailed breakdown of a given task.
 * - DeepDiveOnTaskInput - The input type for the deepDiveOnTask function.
 * - DeepDiveOnTaskOutput - The return type for the deepDiveOnTask function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DeepDiveOnTaskInputSchema = z.object({
  task: z.string().describe('The specific task to break down.'),
  userProfile: z.string().describe('Context about the user (e.g., "A student new to programming").'),
});
export type DeepDiveOnTaskInput = z.infer<typeof DeepDiveOnTaskInputSchema>;

const ResourceSchema = z.object({
    title: z.string().describe('The title of the resource.'),
    url: z.string().url().describe('The URL for the resource.'),
    type: z.enum(['Article', 'Video', 'Tool', 'Documentation', 'Example']).describe('The type of resource.'),
});

const DeepDiveOnTaskOutputSchema = z.object({
  subTasks: z.array(z.string()).describe('A list of granular, actionable sub-tasks required to complete the main task.'),
  timeEstimate: z.string().describe('A realistic time estimate to complete the task (e.g., "3-5 hours", "2 days").'),
  resources: z.array(ResourceSchema).describe('A curated list of 2-3 highly relevant resources to help with this specific task.'),
});
export type DeepDiveOnTaskOutput = z.infer<typeof DeepDiveOnTaskOutputSchema>;


export async function deepDiveOnTask(input: DeepDiveOnTaskInput): Promise<DeepDiveOnTaskOutput> {
  return deepDiveOnTaskFlow(input);
}

const prompt = ai.definePrompt({
  name: 'deepDiveOnTaskPrompt',
  input: {schema: DeepDiveOnTaskInputSchema},
  output: {schema: DeepDiveOnTaskOutputSchema},
  prompt: `You are an expert project manager and career coach. Your goal is to take a single, high-level task and break it down into a detailed, step-by-step action plan for a student.

Analyze the request based on the user's context:
- **User's Current Situation:** They are a student described as: "{{{userProfile}}}"
- **User's Goal:** To complete the task: "{{{task}}}"
- **Potential Obstacles:** As a student, they may have limited prior knowledge or experience.

Based on this analysis, generate the following:
1.  **Sub-Tasks**: A list of small, concrete, and sequential steps. Assume the user may be new to this area, so break things down clearly to overcome potential knowledge gaps.
2.  **Time Estimate**: A realistic estimation of how long it would take an average student to complete this task.
3.  **Resources**: A short, curated list of 2-3 high-quality, directly relevant resources (articles, tools, documentation) that would help overcome the initial learning curve.`,
});

const deepDiveOnTaskFlow = ai.defineFlow(
  {
    name: 'deepDiveOnTaskFlow',
    inputSchema: DeepDiveOnTaskInputSchema,
    outputSchema: DeepDiveOnTaskOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
