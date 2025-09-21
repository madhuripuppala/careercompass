
'use server';
/**
 * @fileOverview An AI flow for generating a personalized plan for a roadmap step.
 *
 * - getPersonalizedStep - A function that returns a detailed plan for a given task.
 * - PersonalizeStepInput - The input type for the getPersonalizedStep function.
 * - PersonalizedStep - The output type for the getPersonalizedStep function.
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { z } from 'zod';

const PersonalizeStepInputSchema = z.object({
  task: z.string().describe('The high-level task or roadmap milestone to be broken down.'),
});
export type PersonalizeStepInput = z.infer<typeof PersonalizeStepInputSchema>;

const ActionStepSchema = z.object({
  title: z.string().describe('The concise title of the action step.'),
  description: z.string().describe('A brief, one-to-two sentence description of what this step involves.'),
});

const PersonalizedStepSchema = z.object({
  introduction: z.string().describe('A brief, encouraging paragraph introducing the action plan.'),
  steps: z.array(ActionStepSchema).describe('A list of 3-5 concrete action steps to accomplish the task.'),
});
export type PersonalizedStep = z.infer<typeof PersonalizedStepSchema>;

// Initialize the Google Generative AI client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({
  model: 'gemini-1.5-flash-latest',
  generationConfig: { responseMimeType: 'application/json' },
});


export async function getPersonalizedStep(
  input: PersonalizeStepInput
): Promise<PersonalizedStep> {

  const validatedInput = PersonalizeStepInputSchema.safeParse(input);
  if (!validatedInput.success) {
    throw new Error(`Invalid input: ${validatedInput.error.message}`);
  }

  const { task } = validatedInput.data;

  const prompt = `
    You are a helpful career advisor AI. Your goal is to break down a high-level career development task into a concrete, actionable checklist for a student.

    The user wants to accomplish the following task:
    "${task}"

    Generate a short, encouraging introduction and then a list of 3-5 specific, actionable steps a student can take to complete this task.
    For each step, provide a clear title and a brief description.

    You must only return a single, valid JSON object that conforms to the following structure. Do not include any other text, markdown, or formatting.
    
    {
      "introduction": "A brief, encouraging paragraph introducing the action plan.",
      "steps": [
        {
          "title": "The concise title of the action step.",
          "description": "A brief, one-to-two sentence description of what this step involves."
        }
      ]
    }
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    // Clean the response to ensure it's a valid JSON string
    const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();

    const parsedJson = JSON.parse(cleanedText);
    
    // Validate the parsed JSON against our Zod schema
    const validationResult = PersonalizedStepSchema.safeParse(parsedJson);

    if (!validationResult.success) {
      console.error("AI output failed Zod validation:", validationResult.error);
      throw new Error("The AI returned a plan with an invalid structure.");
    }
    
    return validationResult.data;

  } catch (e: any) {
    console.error(`Error in getPersonalizedStep: ${e.message}`, e);
    throw new Error("The AI returned an invalid plan. Please try again.");
  }
}
