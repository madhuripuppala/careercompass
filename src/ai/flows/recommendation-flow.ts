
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
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash-latest' });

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
You are a career advisor AI. Your task is to recommend 3 suitable careers for a user based on their profile.
You MUST return a valid JSON object that conforms to the provided output schema. Do not include any other text, introductory statements, or markdown formatting like \`\`\`json. Your entire response must be only the JSON object.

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
${careers.map(c => `- ${c.title}`).join('\n')}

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
    
    // Clean the response to ensure it's a valid JSON string
    const cleanedText = text.replace(/^```json\s*/, '').replace(/```\s*$/, '').trim();

    try {
        const parsed = JSON.parse(cleanedText);
        return RecommendationOutputSchema.parse(parsed);
    } catch (parseError: any) {
        console.error("Failed to parse or validate career recommendation AI output.", {
            rawText: text,
            cleanedText: cleanedText,
            parseErrorMessage: parseError.message,
        });
        // Re-throwing a more specific error or falling back
        throw new Error("The AI returned an invalid recommendation format. Please try again.");
    }
  } catch (error: any) {
    console.error("Failed to get career recommendation:", error.message);
    
    // Fallback in case of API error (like rate limiting) or a parsing error
    let reason = "Based on general demand and versatility, this is a solid starting point. We encountered an issue generating a personalized recommendation, but this path offers a wide range of opportunities.";
    if (error.message.includes('429')) {
        reason = "Our AI is experiencing high demand. While we wait for capacity, here is a popular career path to explore. Please try again in a few minutes for personalized results.";
    }

     return {
      recommendations: [
        {
          title: 'Software Engineer',
          description: 'Build and maintain software applications, from web apps to mobile solutions.',
          reasoning: reason,
        },
        {
          title: 'UI/UX Designer',
          description: 'Craft intuitive and visually appealing digital experiences for websites and apps.',
          reasoning: reason,
        },
        {
          title: 'Data Scientist',
          description: 'Analyze complex data to uncover insights and drive business decisions.',
          reasoning: reason,
        }
      ],
    };
  }
}
