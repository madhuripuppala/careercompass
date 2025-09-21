
'use server';
/**
 * @fileOverview A flow for generating a detailed, actionable checklist for a given task.
 *
 * - getDeepDive - A function that returns a detailed plan for a given task.
 * - DeepDiveInput - The input type for the getDeepDive function.
 * - DeepDiveOutput - The return type for the getDeepDive function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const DeepDiveInputSchema = z.object({
  task: z.string().describe('The task or milestone the user wants a deep dive on.'),
});
export type DeepDiveInput = z.infer<typeof DeepDiveInputSchema>;

const ResourceSchema = z.object({
  title: z.string(),
  url: z.string(),
  type: z.enum(['video', 'article', 'course', 'book', 'tool']),
  description: z.string(),
});

const ActionItemSchema = z.object({
  title: z.string(),
  description: z.string(),
  resources: z.array(ResourceSchema).optional(),
});

const DeepDiveOutputSchema = z.object({
  introduction: z.string(),
  actionableChecklist: z.array(ActionItemSchema),
  conclusion: z.string(),
});
export type DeepDiveOutput = z.infer<typeof DeepDiveOutputSchema>;

const deepDivePrompt = ai.definePrompt(
  {
    name: 'deepDivePrompt',
    input: {
      schema: z.object({
        task: z.string(),
      }),
    },
    output: {
      schema: DeepDiveOutputSchema,
    },
    prompt: `
    You are an expert career coach and learning strategist. A user wants a "deep dive" into a specific career-related task.
    Your goal is to create a detailed, encouraging, and highly actionable plan for them.

    The user wants to accomplish the following task:
    "{{{task}}}"

    Based on this task, generate a structured deep dive plan.
    The output MUST be a valid JSON object that conforms to the following structure. Respond ONLY with the JSON object, with no other text or markdown.
    
    Create 3-5 actionable steps. For each step, suggest 1-2 high-quality resources.
    Ensure the tone is supportive and empowering.
  `,
  },
);

const deepDiveFlow = ai.defineFlow(
  {
    name: 'deepDiveFlow',
    inputSchema: DeepDiveInputSchema,
    outputSchema: DeepDiveOutputSchema,
  },
  async (input) => {
    const {output} = await deepDivePrompt(input);
    if (!output) {
      throw new Error('The AI returned an invalid plan. Please try again.');
    }
    return output;
  }
);

// The main exported function
export async function getDeepDive(input: DeepDiveInput): Promise<DeepDiveOutput> {
  return deepDiveFlow(input);
}
