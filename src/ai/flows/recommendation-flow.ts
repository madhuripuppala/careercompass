
'use server';
/**
 * @fileOverview An AI flow for recommending a career based on user quiz answers.
 *
 * - getCareerRecommendation - A function that takes quiz answers and returns a recommended career ID.
 * - RecommendationInput - The input type for the getCareerRecommendation function.
 * - RecommendationOutput - The return type for the getCareerRecommendation function.
 */
import {ai} from '@/ai/genkit';
import {careers} from '@/lib/data';
import {z} from 'zod';

const RecommendationInputSchema = z.object({
  goals: z.string().describe("User's primary career goals and objectives."),
  situation: z
    .string()
    .describe(
      "User's current situation, including skills, resources, and constraints."
    ),
  education: z
    .string()
    .describe("User's educational background, major, and interests."),
  preferences: z
    .string()
    .describe(
      "User's preferences for a work environment and their work values."
    ),
  obstacles: z
    .string()
    .describe("User's biggest obstacles or challenges right now."),
});
export type RecommendationInput = z.infer<typeof RecommendationInputSchema>;

const RecommendationOutputSchema = z.object({
  careerId: z.string().describe('The ID of the recommended career path.'),
  reasoning: z
    .string()
    .describe(
      'A brief, 2-3 sentence explanation for why this career was recommended.'
    ),
});
export type RecommendationOutput = z.infer<typeof RecommendationOutputSchema>;

const availableCareers = careers.map((c) => ({
  id: c.id,
  title: c.title,
  description: c.description,
}));

const recommendationPrompt = ai.definePrompt({
  name: 'recommendationPrompt',
  input: {
    schema: RecommendationInputSchema.extend({
      availableCareers: z.any(),
    }),
  },
  output: {
    schema: RecommendationOutputSchema,
  },
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
    ],
  },
  prompt: `
    You are a career advisor AI. Your task is to recommend the most suitable career for a user and provide a brief justification for your choice.

    Analyze the user's profile below:
    - **Career Goals:** {{{goals}}}
    - **Current Situation (Skills, Constraints):** {{{situation}}}
    - **Education & Interests:** {{{education}}}
    - **Work Preferences & Values:** {{{preferences}}}
    - **Obstacles:** {{{obstacles}}}

    Based on this information, choose the single best career path from the following list. 
    Respond ONLY with a valid JSON object containing the chosen "careerId" and a "reasoning" field explaining your choice in 2-3 sentences.
    
    Example Response:
    {
        "careerId": "software-engineer",
        "reasoning": "Given your strong Python skills and interest in building things, software engineering is a great fit. It aligns with your goal of finding a stable job in tech and offers many opportunities for growth."
    }

    Available Careers:
    {{{json availableCareers}}}
  `,
});

const recommendationFlow = ai.defineFlow(
  {
    name: 'recommendationFlow',
    inputSchema: RecommendationInputSchema,
    outputSchema: RecommendationOutputSchema,
  },
  async (input) => {
    const {output} = await recommendationPrompt({
      ...input,
      availableCareers,
    });
    if (output && careers.some((c) => c.id === output.careerId)) {
      return output;
    }

    // Fallback to a default if parsing or validation fails
    return {
      careerId: 'software-engineer',
      reasoning:
        "Based on general demand and versatility, Software Engineer is a solid starting point. We encountered an issue generating a personalized recommendation, but this path offers a wide range of opportunities.",
    };
  }
);

export async function getCareerRecommendation(
  input: RecommendationInput
): Promise<RecommendationOutput> {
  return recommendationFlow(input);
}
