
'use server';
/**
 * @fileOverview An AI flow for generating a deep-dive plan for a specific career task.
 *
 * - getDeepDivePlan - A function that returns a detailed guide with resources for a task.
 * - DeepDiveInput - The input type for the getDeepDivePlan function.
 * - DeepDivePlan - The output type for the getDeepDivePlan function.
 */
import { z } from 'zod';
import { ai } from '@/ai/genkit';
import { geminiPro } from '@genkit-ai/googleai';


const DeepDiveInputSchema = z.object({
  careerTitle: z
    .string()
    .describe('The overall career path the user is pursuing.'),
  taskTitle: z
    .string()
    .describe('The specific roadmap step or task for the deep dive.'),
});
export type DeepDiveInput = z.infer<typeof DeepDiveInputSchema>;

const ResourceSchema = z.object({
  type: z
    .enum(['Article', 'Video', 'Book', 'Course', 'Tool', 'Community'])
    .describe('The type of the resource.'),
  title: z.string().describe('The descriptive title of the resource.'),
  url: z.string().url().describe('The URL to access the resource.'),
  description: z.string().describe('A brief explanation of why this resource is helpful.'),
});

const DeepDivePlanSchema = z.object({
  conceptualBreakdown: z
    .array(
      z.object({
        concept: z.string().describe('The name of a core concept or theory.'),
        description: z
          .string()
          .describe(
            'A brief, easy-to-understand explanation of the concept.'
          ),
      })
    )
    .describe(
      'A list of 2-3 fundamental concepts the user needs to understand for this task.'
    ),
  practicalSteps: z
    .array(
      z.object({
        step: z.string().describe('A concrete, actionable step to take.'),
        details: z
          .string()
          .describe(
            'A more detailed explanation of how to perform the step and what to focus on.'
          ),
      })
    )
    .describe('A sequence of 3-5 practical steps to execute the task.'),
  recommendedResources: z
    .array(ResourceSchema)
    .describe('A curated list of 3-4 high-quality learning resources.'),
});
export type DeepDivePlan = z.infer<typeof DeepDivePlanSchema>;

const deepDivePrompt = ai.definePrompt({
    name: 'deepDivePrompt',
    model: geminiPro,
    input: { schema: DeepDiveInputSchema },
    output: { schema: DeepDivePlanSchema },
    prompt: `
    You are an expert career mentor and learning strategist. Your goal is to create a detailed "Deep Dive" guide for a student.
    The user is pursuing a career in "{{careerTitle}}" and wants to tackle the following task: "{{taskTitle}}".

    You MUST return a valid JSON object that conforms to the provided output schema. Do not include any other text or markdown formatting in your response. Your entire response must be the JSON object itself.

    Generate a plan with the following sections:
    1.  **Conceptual Breakdown**: Identify 2-3 core underlying concepts the user must understand. Explain each one simply.
    2.  **Practical Steps**: Provide a 3-5 step action plan. Each step should be concrete and include details on how to execute it.
    3.  **Recommended Resources**: Curate a list of 3-4 high-quality, real, and publicly accessible online resources (articles, videos, tools, etc.). Provide a valid URL for each. Explain why each resource is useful.
`,
    config: {
        generationConfig: {
            responseMimeType: 'application/json',
        }
    }
});


const deepDiveFlow = ai.defineFlow(
  {
    name: 'deepDiveFlow',
    inputSchema: DeepDiveInputSchema,
    outputSchema: DeepDivePlanSchema,
  },
  async (input) => {
    const { output } = await deepDivePrompt(input);
    if (!output) {
      throw new Error('Deep dive generation failed.');
    }
    return output;
  }
);


export async function getDeepDivePlan(
  input: DeepDiveInput
): Promise<DeepDivePlan> {
  try {
    return await deepDiveFlow(input);
  } catch (e: any) {
    console.error(`Error in getDeepDivePlan: ${e.message}`, e);
    
    // Re-throw a more informative error
    if (e.cause && e.cause.status) {
        throw new Error(`AI operation failed with status ${e.cause.status}: ${e.cause.statusText}`);
    } else if (e instanceof z.ZodError) {
        throw new Error(`AI response validation failed: ${e.message}`);
    }
    
    throw new Error(`AI operation failed: ${e.message}`);
  }
}
