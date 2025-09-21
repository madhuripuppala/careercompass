
'use server';
/**
 * @fileOverview An AI flow for recommending careers based on user quiz answers.
 *
 * - getCareerRecommendation - A function that takes quiz answers and returns a list of recommended careers.
 * - RecommendationInput - The input type for the getCareerRecommendation function.
 * - RecommendationOutput - The return type for the getCareerRecommendation function.
 */
import { z } from 'zod';
import { careers } from '@/lib/data';
import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai';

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

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

const safetySettings = [
  {
    category: HarmCategory.HARM_CATEGORY_HARASSMENT,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
];

const promptTemplate = `
You are a career advisor AI. Your task is to recommend 3 suitable careers for a user and provide a brief justification for each choice.
You must return a valid JSON object that conforms to the provided output schema. Do not include any other text or markdown formatting like \`\`\`json.

**Output Schema:**
\`\`\`json
{
  "recommendations": [
    {
      "title": "The title of the recommended career path.",
      "description": "A brief, one-sentence summary of what this career involves.",
      "reasoning": "A brief, 2-3 sentence explanation for why this career was recommended for the user."
    }
  ]
}
\`\`\`

Here is a list of available career profiles you can draw from:
${careers.map(c => `- ${c.title}: ${c.description}`).join('\n')}

Analyze the user's profile below:
- **Career Goals:** {{{goals}}}
- **Current Situation (Skills, Constraints):** {{{situation}}}
- **Education & Interests:** {{{education}}}
- **Work Preferences & Values:** {{{preferences}}}
- **Obstacles:** {{{obstacles}}}

Based on this information, generate a list of 3 relevant career suggestions from the provided list.
`;


export async function getCareerRecommendation(
  input: RecommendationInput
): Promise<RecommendationOutput> {

  let populatedPrompt = promptTemplate;
  for (const [key, value] of Object.entries(input)) {
    populatedPrompt = populatedPrompt.replace(`{{{${key}}}}`, value);
  }

  try {
    const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: populatedPrompt }] }],
        safetySettings,
    });
    const response = result.response;
    const text = response.text();
    
    try {
        const parsed = JSON.parse(text);
        return RecommendationOutputSchema.parse(parsed);
    } catch (parseError) {
        console.error("Failed to parse career recommendation AI output:", parseError, "Raw text:", text);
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
  } catch (error) {
    console.error("Failed to get career recommendation:", error);
    // Fallback in case of API error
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
