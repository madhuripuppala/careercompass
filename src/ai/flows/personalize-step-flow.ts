
'use server';
/**
 * @fileOverview An AI flow for generating a personalized plan for a roadmap step.
 *
 * - getPersonalizedStep - A function that returns a detailed plan for a given task.
 * - PersonalizeStepInput - The input type for the getPersonalizedStep function.
 * - PersonalizedStep - The output type for the getPersonalizedStep function.
 */
import { z } from 'zod';
import { ai } from '@/ai/genkit';
import { geminiPro } from '@genkit-ai/googleai';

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


const personalizePrompt = ai.definePrompt({
    name: 'personalizePrompt',
    model: geminiPro,
    input: { schema: PersonalizeStepInputSchema },
    output: { schema: PersonalizedStepSchema },
    prompt: `
        You are a helpful career advisor AI. Your goal is to break down a high-level career development task into a concrete, actionable checklist for a student.
        You MUST return a valid JSON object that conforms to the provided output schema. Do not include any other text or markdown formatting in your response. Your entire response must be the JSON object itself.

        The user wants to accomplish the following task:
        "{{task}}"

        Generate a short, encouraging introduction and then a list of 3-5 specific, actionable steps a student can take to complete this task.
        For each step, provide a clear title and a brief description.
    `,
    config: {
        generationConfig: {
            responseMimeType: 'application/json',
        }
    }
});


const personalizeStepFlow = ai.defineFlow(
  {
    name: 'personalizeStepFlow',
    inputSchema: PersonalizeStepInputSchema,
    outputSchema: PersonalizedStepSchema,
  },
  async (input) => {
    const { output } = await personalizePrompt(input);
    if (!output) {
      throw new Error('Personalized step generation failed.');
    }
    return output;
  }
);


export async function getPersonalizedStep(
  input: PersonalizeStepInput
): Promise<PersonalizedStep> {
  try {
    return await personalizeStepFlow(input);
  } catch (e: any) {
    console.error(`Error in getPersonalizedStep: ${e.message}`, e);
    
    // Re-throw a more informative error
    if (e.cause && e.cause.status) {
        throw new Error(`AI operation failed with status ${e.cause.status}: ${e.cause.statusText}`);
    } else if (e instanceof z.ZodError) {
        throw new Error(`AI response validation failed: ${e.message}`);
    }
    
    throw new Error(`AI operation failed: ${e.message}`);
  }
}
