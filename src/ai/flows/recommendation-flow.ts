
'use server';
/**
 * @fileOverview An AI flow for recommending careers based on user quiz answers.
 *
 * - getCareerRecommendation - A function that takes quiz answers and returns a list of recommended careers.
 * - RecommendationInput - The input type for the getCareerRecommendation function.
 * - RecommendationOutput - The return type for the getCareerRecommendation function.
 */
import { GoogleGenerativeAI } from '@google/generative-ai';
import { careers } from '@/lib/data';
import { z } from 'zod';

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

const CareerSuggestionSchema = z.object({
  title: z.string().describe('The title of the recommended career path.'),
  description: z.string().describe('A brief, one-sentence summary of what this career involves.'),
  reasoning: z
    .string()
    .describe(
      'A brief, 2-3 sentence explanation for why this career was recommended for the user.'
    ),
});

const RecommendationOutputSchema = z.object({
  recommendations: z.array(CareerSuggestionSchema),
});
export type RecommendationOutput = z.infer<typeof RecommendationOutputSchema>;

const recommendationPrompt = `
    You are a career advisor AI. Your task is to recommend 3-5 suitable careers for a user and provide a brief justification for each choice.

    Analyze the user's profile below:
    - **Career Goals:** {goals}
    - **Current Situation (Skills, Constraints):** {situation}
    - **Education & Interests:** {education}
    - **Work Preferences & Values:** {preferences}
    - **Obstacles:** {obstacles}

    Based on this information, generate a list of 3 to 5 diverse and relevant career suggestions.
    You can suggest common careers, but also try to include at least one or two more creative or less obvious options that might be a good fit.
    
    Do not use the list of available careers below. Generate new, personalized recommendations.
    Available Careers (for context only, do not limit your suggestions to this list):
    ${JSON.stringify(careers.map(c => ({ id: c.id, title: c.title, description: c.description })), null, 2)}
    
    Your output MUST be a JSON object that follows this Zod schema:
    ${JSON.stringify(RecommendationOutputSchema.shape)}
  `;

export async function getCareerRecommendation(
  input: RecommendationInput
): Promise<RecommendationOutput> {
  const filledPrompt = recommendationPrompt
    .replace('{goals}', input.goals)
    .replace('{situation}', input.situation)
    .replace('{education}', input.education)
    .replace('{preferences}', input.preferences)
    .replace('{obstacles}', input.obstacles);

  try {
    const result = await model.generateContent(filledPrompt);
    const response = await result.response;
    const text = response.text();
    const parsed = JSON.parse(text);

    const validation = RecommendationOutputSchema.safeParse(parsed);
    if (!validation.success) {
      console.error("AI output validation failed:", validation.error);
      throw new Error("The AI returned an invalid recommendation format.");
    }

    return validation.data;
  } catch (error) {
    console.error("Failed to get career recommendation or parse AI output:", error);
    // Fallback to a default if parsing or validation fails
    return {
      recommendations: [
        {
          title: 'Software Engineer',
          description: 'Build and maintain software applications, from web apps to mobile solutions.',
          reasoning: "Based on general demand and versatility, Software Engineer is a solid starting point. We encountered an issue generating a personalized recommendation, but this path offers a wide range of opportunities.",
        }
      ],
    };
  }
}
