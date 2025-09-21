'use server';
/**
 * @fileOverview An AI flow for generating a deep-dive plan for a specific career task.
 *
 * - getDeepDivePlan - A function that returns a detailed guide with resources for a task.
 * - DeepDiveInput - The input type for the getDeepDivePlan function.
 * - DeepDivePlan - The output type for the getDeepDivePlan function.
 */
import { z } from 'zod';
import { GoogleGenerativeAI } from '@google/generative-ai';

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

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const prompt = `
    You are an expert career mentor and learning strategist. Your goal is to create a detailed "Deep Dive" guide for a student.
    The user is pursuing a career in "{{{careerTitle}}}" and wants to tackle the following task: "{{{taskTitle}}}".

    You MUST return a valid JSON object that conforms to the provided output schema. Do not include any other text or markdown formatting in your response. Your entire response must be the JSON object itself.

    **Output Schema:**
    \`\`\`json
    {
      "conceptualBreakdown": [
        {
          "concept": "The name of a core concept or theory.",
          "description": "A brief, easy-to-understand explanation of the concept."
        }
      ],
      "practicalSteps": [
        {
          "step": "A concrete, actionable step to take.",
          "details": "A more detailed explanation of how to perform the step and what to focus on."
        }
      ],
      "recommendedResources": [
        {
          "type": "Article" | "Video" | "Book" | "Course" | "Tool" | "Community",
          "title": "The descriptive title of the resource.",
          "url": "The URL to access the resource.",
          "description": "A brief explanation of why this resource is helpful."
        }
      ]
    }
    \`\`\`

    Generate a plan with the following sections:
    1.  **Conceptual Breakdown**: Identify 2-3 core underlying concepts the user must understand. Explain each one simply.
    2.  **Practical Steps**: Provide a 3-5 step action plan. Each step should be concrete and include details on how to execute it.
    3.  **Recommended Resources**: Curate a list of 3-4 high-quality, real, and publicly accessible online resources (articles, videos, tools, etc.). Provide a valid URL for each. Explain why each resource is useful.
`;

export async function getDeepDivePlan(
  input: DeepDiveInput
): Promise<DeepDivePlan> {
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash-latest',
    generationConfig: {
      responseMimeType: 'application/json',
    },
  });

  const populatedPrompt = prompt
    .replace('{{{careerTitle}}}', input.careerTitle)
    .replace('{{{taskTitle}}}', input.taskTitle);

  let text = '';
  try {
    const result = await model.generateContent(populatedPrompt);
    const response = result.response;
    text = response.text();

    const validated = DeepDivePlanSchema.parse(JSON.parse(text));
    return validated;
  } catch (e: any) {
    console.error('Error in getDeepDivePlan. Raw AI response text:', text);
    console.error('Underlying error:', e);

    if (e instanceof z.ZodError) {
      throw new Error(`AI response validation failed: ${e.message}`);
    }
    if (e instanceof SyntaxError) {
      throw new Error('Failed to parse AI response as JSON.');
    }

    throw new Error(`AI operation failed: ${e.message}`);
  }
}
