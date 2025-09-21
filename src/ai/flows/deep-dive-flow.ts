
'use server';
/**
 * @fileOverview A flow for generating a detailed, actionable checklist for a given task.
 *
 * - getDeepDive - A function that returns a detailed plan for a given task.
 * - DeepDiveInput - The input type for the getDeepDive function.
 * - DeepDiveOutput - The return type for the getDeepDive function.
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { z } from 'zod';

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

// The main exported function
export async function getDeepDive(input: DeepDiveInput): Promise<DeepDiveOutput> {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string);
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash-latest',
    generationConfig: { responseMimeType: 'application/json' },
  });

  const prompt = `
    You are an expert career coach and learning strategist. A user wants a "deep dive" into a specific career-related task.
    Your goal is to create a detailed, encouraging, and highly actionable plan for them.

    The user wants to accomplish the following task:
    "${input.task}"

    Based on this task, generate a structured deep dive plan.
    The output MUST be a valid JSON object that conforms to the following Zod schema. Respond ONLY with the JSON object, with no other text or markdown.
    
    \`\`\`json
    ${JSON.stringify(DeepDiveOutputSchema.shape, null, 2)}
    \`\`\`
    
    Create 3-5 actionable steps. For each step, suggest 1-2 high-quality resources.
    Ensure the tone is supportive and empowering.
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    const parsed = JSON.parse(text);
    return DeepDiveOutputSchema.parse(parsed);
  } catch (error) {
    console.error("Failed to get deep dive or parse AI output:", error);
    throw new Error("The AI returned an invalid plan. Please try again.");
  }
}
