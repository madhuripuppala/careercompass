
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
import { zodToJsonSchema } from 'zod-to-json-schema';

if (!process.env.GEMINI_API_KEY) {
  throw new Error('GEMINI_API_KEY is not set');
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({
  model: 'gemini-1.5-flash-latest',
  generationConfig: {
    responseMimeType: 'application/json',
  },
});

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


const personalizePrompt = `
    You are a helpful career advisor AI. Your goal is to break down a high-level career development task into a concrete, actionable checklist for a student.

    The user wants to accomplish the following task:
    "{{{task}}}"

    Generate a short, encouraging introduction and then a list of 3-5 specific, actionable steps a student can take to complete this task.
    For each step, provide a clear title and a brief description.
    
    Your output MUST be a JSON object that follows this JSON schema:
    ${JSON.stringify(zodToJsonSchema(PersonalizedStepSchema))}
  `;

export async function getPersonalizedStep(
  input: PersonalizeStepInput
): Promise<PersonalizedStep> {
    const filledPrompt = personalizePrompt.replace('{{{task}}}', input.task);
    let text = '';

    try {
        const result = await model.generateContent(filledPrompt);
        const response = await result.response;
        text = response.text();
        
        // Clean the response to remove markdown and other non-JSON characters
        const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();

        const parsed = JSON.parse(cleanedText);

        const validation = PersonalizedStepSchema.safeParse(parsed);

        if (!validation.success) {
            console.error("AI output validation failed:", validation.error.flatten());
            // Log the problematic data for debugging
            console.error("Invalid data received from AI:", cleanedText);
            throw new Error("The AI returned an invalid plan format.");
        }
        return validation.data;
    } catch (error) {
        console.error("Failed to get personalized plan or parse AI output:", error);
        // Log the raw text that failed to parse
        console.error("Raw AI output that caused the error:", text);
        throw new Error("The AI returned an invalid plan. Please try again.");
    }
}
