
'use server';
/**
 * @fileOverview An AI flow for recommending a career based on user quiz answers.
 *
 * - getCareerRecommendation - A function that takes quiz answers and returns a recommended career ID.
 * - RecommendationInput - The input type for the getCareerRecommendation function.
 * - RecommendationOutput - The return type for the getCareerRecommendation function.
 */

import { z } from 'zod';
import { careers } from '@/lib/data';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Basic validation for the API key
if (!process.env.GEMINI_API_KEY) {
  throw new Error('The GEMINI_API_KEY environment variable is missing.');
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });


// Create a simple array of career IDs and titles for the prompt
const availableCareers = careers.map(c => ({ id: c.id, title: c.title, description: c.description }));

const RecommendationInputSchema = z.object({
  goals: z.string().describe('User\'s primary career goals and objectives.'),
  situation: z.string().describe('User\'s current situation, including skills, resources, and constraints.'),
  education: z.string().describe('User\'s educational background, major, and interests.'),
  preferences: z.string().describe('User\'s preferences for a work environment and their work values.'),
  obstacles: z.string().describe('User\'s biggest obstacles or challenges right now.'),
});
export type RecommendationInput = z.infer<typeof RecommendationInputSchema>;

const RecommendationOutputSchema = z.object({
    careerId: z.string().describe('The ID of the recommended career path.'),
});
export type RecommendationOutput = z.infer<typeof RecommendationOutputSchema>;


export async function getCareerRecommendation(input: RecommendationInput): Promise<RecommendationOutput> {
    RecommendationInputSchema.parse(input);

    const prompt = `
    You are a career advisor AI. Your task is to recommend the most suitable career for a user based on their answers to a discovery quiz.

    Analyze the user's profile below:
    - **Career Goals:** ${input.goals}
    - **Current Situation (Skills, Constraints):** ${input.situation}
    - **Education & Interests:** ${input.education}
    - **Work Preferences & Values:** ${input.preferences}
    - **Obstacles:** ${input.obstacles}

    Based on this information, choose the single best career path from the following list. 
    Respond ONLY with a JSON object containing the chosen career's "careerId". Do not include any other text or markdown formatting. For example: {"careerId": "software-engineer"}

    Available Careers:
    ${JSON.stringify(availableCareers, null, 2)}
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```|({[\s\S]*})/);
    if (!jsonMatch) {
      throw new Error("The AI response did not contain valid JSON.");
    }
    const cleanedJson = jsonMatch[1] || jsonMatch[2];
    const parsedOutput = JSON.parse(cleanedJson);

    const validatedResult = RecommendationOutputSchema.parse(parsedOutput);

    if (careers.some(c => c.id === validatedResult.careerId)) {
        return validatedResult;
    }
  } catch (e) {
      console.error("AI returned invalid JSON or a non-existent careerId:", e);
  }
  
  // Fallback to a default if parsing or validation fails
  return { careerId: 'software-engineer' };
}
