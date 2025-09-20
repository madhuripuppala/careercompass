
'use server';
/**
 * @fileOverview A flow for generating a detailed, actionable checklist for a given task.
 *
 * - getDeepDive - A function that returns a detailed plan for a given task.
 * - DeepDiveInput - The input type for the getDeepDive function.
 * - DeepDiveOutput - The return type for the getDeepDive function.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { z } from 'genkit';

// Input and Output Schemas
const DeepDiveInputSchema = z.object({
  task: z.string().describe('The task or milestone the user wants a deep dive on.'),
});
export type DeepDiveInput = z.infer<typeof DeepDiveInputSchema>;

const ResourceSchema = z.object({
  title: z.string().describe('The title of the resource.'),
  url: z.string().describe('The URL of the resource.'),
  type: z.enum(['video', 'article', 'course', 'book', 'tool']).describe('The type of resource.'),
  description: z.string().describe('A brief description of why this resource is helpful.'),
});

const ActionItemSchema = z.object({
  title: z.string().describe('A clear, actionable title for the step.'),
  description: z.string().describe('A detailed description of what to do in this step.'),
  resources: z.array(ResourceSchema).optional().describe('A list of curated resources for this action item.'),
});

const DeepDiveOutputSchema = z.object({
  introduction: z.string().describe('A brief, encouraging introduction to the task plan.'),
  actionableChecklist: z.array(ActionItemSchema).describe('A list of concrete steps to complete the task.'),
  conclusion: z.string().describe('A concluding remark to motivate the user.'),
});
export type DeepDiveOutput = z.infer<typeof DeepDiveOutputSchema>;


// The main exported function that calls the Genkit flow
export async function getDeepDive(input: DeepDiveInput): Promise<DeepDiveOutput> {
  return deepDiveFlow(input);
}


// Genkit Prompt
const deepDivePrompt = ai.definePrompt({
  name: 'deepDivePrompt',
  model: googleAI.model('gemini-1.5-flash'),
  input: { schema: DeepDiveInputSchema },
  output: { schema: DeepDiveOutputSchema },
  prompt: `
    You are an expert career coach and learning strategist. A user wants a "deep dive" into a specific career-related task.
    Your goal is to create a detailed, encouraging, and highly actionable plan for them.

    The user wants to accomplish the following task:
    "{{{task}}}"

    Based on this task, generate a structured deep dive plan with the following components:
    1.  **Introduction**: Write a brief, encouraging introduction (2-3 sentences) that frames the task and motivates the user.
    2.  **Actionable Checklist**: Create a list of 3-5 concrete, actionable steps. For each step:
        *   Provide a clear \`title\`.
        *   Write a detailed \`description\` explaining what to do and why it's important.
        *   Suggest 1-2 high-quality \`resources\` (like YouTube videos, articles, or well-known courses) that would help with this specific step. For each resource, provide a title, a valid URL, the type of resource, and a short description of its value.
    3.  **Conclusion**: End with a short (1-2 sentences) concluding remark to encourage the user to get started.

    Ensure the tone is supportive and empowering. The output must be in the specified JSON format.
  `,
});


// Genkit Flow
const deepDiveFlow = ai.defineFlow(
  {
    name: 'deepDiveFlow',
    inputSchema: DeepDiveInputSchema,
    outputSchema: DeepDiveOutputSchema,
  },
  async (input) => {
    const { output } = await deepDivePrompt(input);
    return output!;
  }
);
