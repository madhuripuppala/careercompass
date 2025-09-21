
'use server';
/**
 * @fileOverview A flow for generating a detailed, actionable checklist for a given task.
 *
 * - getDeepDive - A function that returns a detailed plan for a given task.
 * - DeepDiveInput - The input type for the getDeepDive function.
 * - DeepDiveOutput - The return type for the getDeepDive function.
 */

import { z } from 'zod';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Basic validation for the API key
if (!process.env.GEMINI_API_KEY) {
  throw new Error('The GEMINI_API_KEY environment variable is missing.');
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

// Input and Output Schemas (using Zod for validation)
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
  const validatedInput = DeepDiveInputSchema.parse(input);

  const prompt = `
    You are an expert career coach and learning strategist. A user wants a "deep dive" into a specific career-related task.
    Your goal is to create a detailed, encouraging, and highly actionable plan for them.

    The user wants to accomplish the following task:
    "${validatedInput.task}"

    Based on this task, generate a structured deep dive plan.
    The output MUST be a valid JSON object that conforms to the following structure. Respond ONLY with the JSON object, with no other text or markdown.
    {
      "introduction": "A brief, encouraging introduction to the task plan (2-3 sentences).",
      "actionableChecklist": [
        {
          "title": "A clear, actionable title for the step.",
          "description": "A detailed description of what to do in this step.",
          "resources": [
            {
              "title": "The title of a helpful resource.",
              "url": "A valid URL for the resource.",
              "type": "The type of resource (video, article, course, book, or tool).",
              "description": "A brief description of why this resource is helpful."
            }
          ]
        }
      ],
      "conclusion": "A short, motivating concluding remark (1-2 sentences)."
    }

    Create 3-5 actionable steps. For each step, suggest 1-2 high-quality resources.
    Ensure the tone is supportive and empowering.
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();
    
    // The Gemini API may return the JSON wrapped in markdown.
    // We need to robustly extract the JSON part.
    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```|({[\s\S]*})/);
    if (!jsonMatch) {
      throw new Error("The AI response did not contain valid JSON.");
    }
    const cleanedJson = jsonMatch[1] || jsonMatch[2];
    const parsedOutput = JSON.parse(cleanedJson);

    // Validate the AI's JSON output against our schema
    const validatedOutput = DeepDiveOutputSchema.parse(parsedOutput);
    return validatedOutput;

  } catch (error) {
    console.error("Failed to get deep dive or parse AI output:", error);
    throw new Error("The AI returned an invalid plan. Please try again.");
  }
}
