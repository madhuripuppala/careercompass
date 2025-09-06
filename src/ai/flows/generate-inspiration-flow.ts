
'use server';

/**
 * @fileOverview A flow that generates an inspirational person profile based on user's quiz answers.
 *
 * - generateInspiration - Creates a personalized inspirational profile.
 * - GenerateInspirationInput - The input type for the generateInspiration function.
 * - GenerateInspirationOutput - The return type for the generateInspiration function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateInspirationInputSchema = z.object({
  goals: z.string().describe("The user's career goals and objectives."),
  situation: z.string().describe("The user's current situation, including skills and constraints."),
  preferences: z.string().describe("The user's work preferences and values."),
  obstacles: z.string().describe("The user's challenges and obstacles."),
});
export type GenerateInspirationInput = z.infer<typeof GenerateInspirationInputSchema>;

const GenerateInspirationOutputSchema = z.object({
  name: z.string().describe("The full name of the fictional inspirational person."),
  careerSummary: z.string().describe("A one-sentence summary of their career (e.g., 'Lead Product Designer at a top tech company')."),
  backstory: z.string().describe("A short, relatable backstory about the person, highlighting how they started from a similar situation as the user."),
  journey: z.string().describe("A paragraph describing their career journey, including key milestones and how they overcame challenges."),
  advice: z.string().describe("A key piece of actionable advice for the user, directly addressing their stated goals and obstacles."),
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
  prompt: `You are an expert career mentor and storyteller. Your task is to create a compelling, fictional-but-realistic profile of a successful individual to inspire a student.

The profile you create must be highly personalized based on the student's quiz answers.

**Student's Profile:**
- **Their Goals:** {{{goals}}}
- **Their Current Situation:** {{{situation}}}
- **Their Preferences & Values:** {{{preferences}}}
- **Their Obstacles & Challenges:** {{{obstacles}}}

**Your Task:**
Based on the student's profile, generate a fictional inspirational person.

1.  **Name:** Create a realistic name.
2.  **Career Summary:** Write a concise, one-sentence summary of their professional role.
3.  **Backstory:** Craft a backstory that mirrors the user's current situation and obstacles. It should create a sense of "If they can do it, so can I."
4.  **Journey:** Describe their career path. Show how they navigated from their starting point to their current success, implicitly showing how they overcame obstacles similar to the user's.
5.  **Advice:** Provide a single, powerful piece of advice that is directly tailored to the user's stated goals and challenges. This should be the most impactful part of the profile.
6.  **Keywords:** List 3-5 relevant keywords for their field or skills.`,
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
