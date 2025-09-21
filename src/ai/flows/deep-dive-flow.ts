
'use server';
/**
 * @fileOverview An AI flow for generating a deep-dive plan for a specific career task.
 *
 * - getDeepDivePlan - A function that returns a detailed guide with resources for a task.
 * - DeepDiveInput - The input type for the getDeepDivePlan function.
 * - DeepDivePlan - The output type for the getDeepDivePlan function.
 */
import { z } from 'zod';
import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai';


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
const model = genAI.getGenerativeModel({ 
    model: 'gemini-1.5-flash-latest',
    generationConfig: {
        responseMimeType: 'application/json',
    }
});

const promptTemplate = `
    You are an expert career mentor and learning strategist. Your goal is to create a detailed "Deep Dive" guide for a student.
    The user is pursuing a career in "{{careerTitle}}" and wants to tackle the following task: "{{taskTitle}}".

    You MUST return a valid JSON object that conforms to the provided output schema. Do not include any other text or markdown formatting in your response. Your entire response must be the JSON object itself.

    **Output Schema:**
    \`\`\`json
    ${JSON.stringify(DeepDivePlanSchema.shape, null, 2)}
    \`\`\`

    Generate a plan with the following sections:
    1.  **Conceptual Breakdown**: Identify 2-3 core underlying concepts the user must understand. Explain each one simply.
    2.  **Practical Steps**: Provide a 3-5 step action plan. Each step should be concrete and include details on how to execute it.
    3.  **Recommended Resources**: Curate a list of 3-4 high-quality, real, and publicly accessible online resources (articles, videos, tools, etc.). Provide a valid URL for each. Explain why each resource is useful.
`;

export async function getDeepDivePlan(
  input: DeepDiveInput
): Promise<DeepDivePlan> {
  let populatedPrompt = promptTemplate
    .replace('{{careerTitle}}', input.careerTitle)
    .replace('{{taskTitle}}', input.taskTitle);

  try {
    const result = await model.generateContent(populatedPrompt);
    const response = result.response;
    const text = response.text();
    
    // Clean the response to ensure it's a valid JSON string
    const cleanedText = text.replace(/^```json\s*/, '').replace(/```\s*$/, '').trim();

    try {
        const parsed = JSON.parse(cleanedText);
        return DeepDivePlanSchema.parse(parsed);
    } catch (parseError: any) {
        console.error("Failed to parse or validate deep dive AI output.", {
            rawText: text,
            cleanedText: cleanedText,
            parseErrorMessage: parseError.message,
        });
        throw new Error(`The AI returned an invalid plan format. Raw output: ${cleanedText}`);
    }
  } catch (e: any) {
    console.error(`Error in getDeepDivePlan: ${e.message}`, e);
    throw new Error(`AI operation failed: ${e.message}`);
  }
}
