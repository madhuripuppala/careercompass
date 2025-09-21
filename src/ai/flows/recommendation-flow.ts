
'use server';
/**
 * @fileOverview An AI flow for recommending a career based on user quiz answers.
 *
 * - getCareerRecommendation - A function that takes quiz answers and returns a recommended career ID.
 * - RecommendationInput - The input type for the getCareerRecommendation function.
 * - RecommendationOutput - The return type for the getCareerRecommendation function.
 */
import { GoogleGenerativeAI } from '@google/generative-ai';
import { careers } from '@/lib/data';
import { z } from 'zod';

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

export async function getCareerRecommendation(
  input: RecommendationInput
): Promise<RecommendationOutput> {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string);
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash-latest',
    generationConfig: { responseMimeType: 'application/json' },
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
    ]
  });

  const prompt = `
    You are a career advisor AI. Your task is to recommend the most suitable career for a user and provide a brief justification for your choice.

    Analyze the user's profile below:
    - **Career Goals:** ${input.goals}
    - **Current Situation (Skills, Constraints):** ${input.situation}
    - **Education & Interests:** ${input.education}
    - **Work Preferences & Values:** ${input.preferences}
    - **Obstacles:** ${input.obstacles}

    Based on this information, choose the single best career path from the following list. 
    Respond ONLY with a valid JSON object containing the chosen "careerId" and a "reasoning" field explaining your choice in 2-3 sentences.
    
    Example Response:
    {
        "careerId": "software-engineer",
        "reasoning": "Given your strong Python skills and interest in building things, software engineering is a great fit. It aligns with your goal of finding a stable job in tech and offers many opportunities for growth."
    }

    Available Careers:
    ${JSON.stringify(availableCareers, null, 2)}
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    const parsed = RecommendationOutputSchema.parse(JSON.parse(text));
    
    // Validate that the returned careerId is one of the available options
    if (careers.some((c) => c.id === parsed.careerId)) {
      return parsed;
    }
    
    // Fallback if the AI returns a non-existent careerId
    throw new Error('AI returned an invalid careerId.');

  } catch (error) {
    console.error("Failed to get career recommendation or parse AI output:", error);
    // Fallback to a default if parsing or validation fails
    return {
      careerId: 'software-engineer',
      reasoning:
        "Based on general demand and versatility, Software Engineer is a solid starting point. We encountered an issue generating a personalized recommendation, but this path offers a wide range of opportunities.",
    };
  }
}
