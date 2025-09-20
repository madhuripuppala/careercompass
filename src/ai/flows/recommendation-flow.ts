
'use server';
/**
 * @fileOverview An AI flow for recommending a career based on user quiz answers.
 *
 * - getCareerRecommendation - A function that takes quiz answers and returns a recommended career ID.
 * - RecommendationInput - The input type for the getCareerRecommendation function.
 * - RecommendationOutput - The return type for the getCareerRecommendation function.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { z } from 'genkit';
import { careers } from '@/lib/data';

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
  return recommendationFlow(input);
}


const recommendationPrompt = ai.definePrompt({
  name: 'recommendationPrompt',
  model: googleAI.model('gemini-1.5-flash'),
  input: { schema: RecommendationInputSchema },
  output: { schema: RecommendationOutputSchema },
  prompt: `
    You are a career advisor AI. Your task is to recommend the most suitable career for a user based on their answers to a discovery quiz.

    Analyze the user's profile below:
    - **Career Goals:** {{{goals}}}
    - **Current Situation (Skills, Constraints):** {{{situation}}}
    - **Education & Interests:** {{{education}}}
    - **Work Preferences & Values:** {{{preferences}}}
    - **Obstacles:** {{{obstacles}}}

    Based on this information, choose the single best career path from the following list. Respond only with the JSON object containing the chosen career's \`careerId\`.

    Available Careers:
    ${JSON.stringify(availableCareers, null, 2)}
  `,
});

const recommendationFlow = ai.defineFlow(
  {
    name: 'recommendationFlow',
    inputSchema: RecommendationInputSchema,
    outputSchema: RecommendationOutputSchema,
  },
  async (input) => {
    const { output } = await recommendationPrompt(input);
    
    // Fallback logic in case the model doesn't return a valid ID
    if (!output?.careerId || !careers.some(c => c.id === output.careerId)) {
        console.warn("AI recommendation was invalid or empty. Falling back to keyword match.");
        const allAnswers = Object.values(input).join(' ').toLowerCase();
        let maxScore = 0;
        let recommendationId = 'software-engineer'; // Default fallback

        for (const career of careers) {
            let currentScore = 0;
            // A simple keyword match as a fallback
            const keywords = `${career.title} ${career.description}`.toLowerCase();
            if (keywords.split(' ').some(kw => allAnswers.includes(kw))) {
                currentScore++;
            }
             if (currentScore > maxScore) {
                maxScore = currentScore;
                recommendationId = career.id;
            }
        }
        return { careerId: recommendationId };
    }
    
    return output;
  }
);
