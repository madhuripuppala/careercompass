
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
    You are a career advisor AI. Your task is to recommend 3-5 suitable careers for a user and provide a brief justification for each choice.

    Analyze the user's profile below:
    - **Career Goals:** ${input.goals}
    - **Current Situation (Skills, Constraints):** ${input.situation}
    - **Education & Interests:** ${input.education}
    - **Work Preferences & Values:** ${input.preferences}
    - **Obstacles:** ${input.obstacles}

    Based on this information, generate a list of 3 to 5 diverse and relevant career suggestions.
    You can suggest common careers, but also try to include at least one or two more creative or less obvious options that might be a good fit.
    
    Respond ONLY with a valid JSON object that matches the following schema.

    Example Response:
    {
      "recommendations": [
        {
          "title": "Software Engineer",
          "description": "Build and maintain software applications, from web apps to mobile solutions.",
          "reasoning": "Given your strong Python skills and interest in building things, software engineering is a great fit. It aligns with your goal of finding a stable job in tech and offers many opportunities for growth."
        },
        {
          "title": "UX Researcher",
          "description": "Understand user behaviors, needs, and motivations through observation techniques, task analysis, and other feedback methodologies.",
          "reasoning": "Your background in psychology and interest in human-computer interaction makes you a strong candidate for UX Research. It combines your analytical skills with a desire to understand people."
        }
      ]
    }

    Do not use the list of available careers below. Generate new, personalized recommendations.
    Available Careers (for context only, do not limit your suggestions to this list):
    ${JSON.stringify(availableCareers, null, 2)}
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    const parsed = RecommendationOutputSchema.parse(JSON.parse(text));
    return parsed;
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
