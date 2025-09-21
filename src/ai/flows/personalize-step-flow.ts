
'use server';
/**
 * @fileOverview An AI flow for generating a personalized plan for a roadmap step.
 *
 * - getPersonalizedStep - A function that returns a detailed plan for a given task.
 * - PersonalizeStepInput - The input type for the getPersonalizedStep function.
 * - PersonalizedStep - The output type for the getPersonalizedStep function.
 */
import { z } from 'zod';
import { GoogleGenerativeAI } from '@google/generative-ai';

const PersonalizeStepInputSchema = z.object({
  task: z
    .string()
    .describe('The high-level task or roadmap milestone to be broken down.'),
});
export type PersonalizeStepInput = z.infer<typeof PersonalizeStepInputSchema>;

const ActionStepSchema = z.object({
  title: z.string().describe('The concise title of the action step.'),
  description: z
    .string()
    .describe(
      'A brief, one-to-two sentence description of what this step involves.'
    ),
});

const PersonalizedStepSchema = z.object({
  introduction: z
    .string()
    .describe(
      'A brief, encouraging paragraph introducing the action plan.'
    ),
  steps: z
    .array(ActionStepSchema)
    .describe('A list of 3-5 concrete action steps to accomplish the task.'),
});
export type PersonalizedStep = z.infer<typeof PersonalizedStepSchema>;

const promptTemplate = `
        You are a helpful career advisor AI. Your goal is to break down a high-level career development task into a concrete, actionable checklist for a student.
        You MUST return a valid JSON object that conforms to the provided output schema. Do not include any other text or markdown formatting in your response. Your entire response must be the JSON object itself.

        **Output Schema:**
        \`\`\`json
        {
          "introduction": "A brief, encouraging paragraph introducing the action plan.",
          "steps": [
            {
              "title": "The concise title of the action step.",
              "description": "A brief, one-to-two sentence description of what this step involves."
            }
          ]
        }
        \`\`\`

        The user wants to accomplish the following task:
        "{{task}}"

        Generate a short, encouraging introduction and then a list of 3-5 specific, actionable steps a student can take to complete this task.
        For each step, provide a clear title and a brief description.
    `;

export async function getPersonalizedStep(
  input: PersonalizeStepInput
): Promise<PersonalizedStep> {
  const apiKey = process.env.GEMINI_ROADMAP_API_KEY || process.env.GEMINI_API_KEY || '';
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set.');
  }
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash-latest',
    generationConfig: {
      responseMimeType: 'application/json',
    },
  });

  const populatedPrompt = promptTemplate.replace('{{task}}', input.task);

  try {
    const result = await model.generateContent(populatedPrompt);
    const response = result.response;
    const text = response.text();

    const cleanedText = text.replace(/^```json\s*/, '').replace(/```\s*$/, '').trim();

    try {
      const parsed = JSON.parse(cleanedText);
      return PersonalizedStepSchema.parse(parsed);
    } catch (parseError: any) {
      console.error('Failed to parse or validate personalized step AI output.', {
        rawText: text,
        cleanedText: cleanedText,
        parseErrorMessage: parseError.message,
      });
      // Re-throwing a more specific error for better debugging
      throw new Error(`The AI returned an invalid plan format that could not be parsed. Raw output: ${cleanedText}`);
    }
  } catch (e: any) {
    console.error(`Error in getPersonalizedStep: ${e.message}`, e);
    
    // Re-throw a more informative error
    if (e instanceof z.ZodError) {
        throw new Error(`AI response validation failed: ${e.message}`);
    }
    
    throw new Error(`AI operation failed: ${e.message}`);
  }
}
