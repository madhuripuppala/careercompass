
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


const genAI = new GoogleGenerativeAI(process.env.GEMINI_ROADMAP_API_KEY || process.env.GEMINI_API_KEY || '');

const prompt = `
    You are a helpful career advisor AI. Your goal is to break down a high-level career development task into a concrete, actionable checklist for a student.
    You MUST return a valid JSON object that conforms to the provided output schema. Do not include any other text or markdown formatting in your response.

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
    "{{{task}}}"

    Generate a short, encouraging introduction and then a list of 3-5 specific, actionable steps a student can take to complete this task.
    For each step, provide a clear title and a brief description.
`;

export async function getPersonalizedStep(
  input: PersonalizeStepInput
): Promise<PersonalizedStep> {
  const model = genAI.getGenerativeModel({ 
    model: 'gemini-pro',
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  const populatedPrompt = prompt.replace('{{{task}}}', input.task);

  try {
    const result = await model.generateContent(populatedPrompt);
    const response = result.response;
    const text = response.text();

    try {
      // Since we are using JSON output mode, we can parse it directly.
      const parsed = JSON.parse(text);
      const validated = PersonalizedStepSchema.parse(parsed);
      return validated;
    } catch (parseError: any) {
        console.error("Failed to parse or validate AI response.", {
            rawText: text,
            parseErrorMessage: parseError.message,
        });
        throw new Error("The AI returned an invalid plan. Please try again.");
    }
  } catch (e: any) {
    console.error(`Error in getPersonalizedStep: ${e.message}`, e);
    throw new Error("The AI returned an invalid plan. Please try again.");
  }
}
