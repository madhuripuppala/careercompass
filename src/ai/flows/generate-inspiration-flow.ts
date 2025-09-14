
'use server';

/**
 * @fileOverview A flow that generates an inspirational person profile based on user's quiz answers.
 *
 * - generateInspiration - Creates a personalized inspirational profile.
 * - GenerateInspirationInput - The input type for the generateInspiration function.
 * - GenerateInspirationOutput - The return type for the generateInspiration function.
 */

import {ai} from '@/ai/genkit';
import {searchPublicFigure} from '@/ai/tools/search';
import {z} from 'genkit';

const GenerateInspirationInputSchema = z.object({
  goals: z.string().describe("The user's career goals and objectives."),
  situation: z.string().describe("The user's current situation, including skills and constraints."),
  education: z.string().describe("The user's educational background, including major and interests."),
  preferences: z.string().describe("The user's work preferences and values."),
  obstacles: z.string().describe("The user's challenges and obstacles."),
});
export type GenerateInspirationInput = z.infer<typeof GenerateInspirationInputSchema>;

const GenerateInspirationOutputSchema = z.object({
  name: z.string().describe("The full name of the real, public inspirational person."),
  careerSummary: z.string().describe("A one-sentence summary of their career (e.g., 'Co-founder of Apple Inc. and visionary entrepreneur')."),
  backstory: z.string().describe("A short, relatable backstory about the person, highlighting their early life or career beginnings, connecting to the user's situation."),
  journey: z.string().describe("A paragraph describing their real career journey, including key milestones and how they overcame challenges relevant to the user."),
  advice: z.string().describe("A key piece of actionable advice inspired by the person's known philosophies or famous quotes, tailored to the user's goals and obstacles."),
  keywords: z.array(z.string()).describe("A list of 3-5 keywords that describe the person's field or key skills (e.g., 'UI/UX Design', 'Entrepreneurship', 'Data Analytics')."),
});
export type GenerateInspirationOutput = z.infer<typeof GenerateInspirationOutputSchema>;

export async function generateInspiration(input: GenerateInspirationInput): Promise<GenerateInspirationOutput> {
  return generateInspirationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateInspirationPrompt',
  input: {schema: GenerateInspirationInputSchema},
  output: {schema: GenerateInspirationOutputSchema},
  tools: [searchPublicFigure],
  prompt: `You are an expert career mentor and biographer. Your task is to identify a real, well-known public figure (e.g., entrepreneur, tech leader, designer, artist) who would be a powerful source of inspiration for a student, based on their quiz answers.

First, use the searchPublicFigure tool to find a suitable person based on the user's profile. You must use the tool.

Then, create a profile based on facts about this real person, but framed to be highly relevant to the student's personal context.

**Student's Profile:**
- **Their Goals:** {{{goals}}}
- **Their Current Situation:** {{{situation}}}
- **Their Educational Background:** {{{education}}}
- **Their Preferences & Values:** {{{preferences}}}
- **Their Obstacles & Challenges:** {{{obstacles}}}

**Your Task:**
1.  **Identify a Real Person:** Based on the student's profile, choose a single, real, public figure whose life and career would be most inspirational.
2.  **Name:** Provide their full, real name.
3.  **Career Summary:** Write a concise, one-sentence summary of their professional role and significance.
4.  **Backstory:** Craft a brief backstory about their early life or career that might resonate with the user's current situation or obstacles.
5.  **Journey:** Describe their actual career path. Highlight key milestones and challenges they overcame that align with the user's journey.
6.  **Advice:** Synthesize a single, powerful piece of advice that reflects the public figure's known philosophies, quotes, or life lessons. Tailor it to be directly applicable to the user's stated goals and challenges.
7.  **Keywords:** List 3-5 relevant keywords for their field or skills.`,
});

const generateInspirationFlow = ai.defineFlow(
  {
    name: 'generateInspirationFlow',
    inputSchema: GenerateInspirationInputSchema,
    outputSchema: GenerateInspirationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
