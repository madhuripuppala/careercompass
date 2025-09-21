
'use server';
/**
 * @fileOverview An AI flow for generating an interactive "Day in the Life" simulation.
 *
 * - getSimulationStep - A function that returns a scenario and choices for a given career and story history.
 * - SimulationInput - The input type for the getSimulationStep function.
 * - SimulationOutput - The return type for the getSimulationStep function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';


// Define the structure for a single choice in the simulation
const ChoiceSchema = z.object({
  id: z.string().describe('A short, unique identifier for this choice, like "a" or "b".'),
  text: z.string().describe('The text describing the choice for the user.'),
});

// Input schema for the simulation flow
const SimulationInputSchema = z.object({
  username: z.string().describe('The name of the user engaging with the simulation.'),
  careerTitle: z.string().describe('The title of the career being simulated, e.g., "Software Engineer".'),
  history: z.array(z.object({
    scenario: z.string(),
    choice: z.string(),
  })).describe('An array of previous scenarios and the user\'s choices to maintain story context. For the first turn, this will be an empty array.'),
});
export type SimulationInput = z.infer<typeof SimulationInputSchema>;


// Output schema for the simulation flow
const SimulationOutputSchema = z.object({
  scenario: z.string().describe('A compelling and descriptive paragraph setting the scene for the user. It should end with a clear question or decision point. Address the user directly by their name.'),
  choices: z.array(ChoiceSchema).length(2).describe('An array of exactly two possible choices the user can make.'),
});
export type SimulationOutput = z.infer<typeof SimulationOutputSchema>;


// The main exported function that calls the Genkit flow
export async function getSimulationStep(input: SimulationInput): Promise<SimulationOutput> {
  return simulationFlow(input);
}


// Genkit Prompt
const simulationPrompt = ai.definePrompt({
  name: 'simulationPrompt',
  model: googleAI('gemini-1.5-flash'),
  input: { schema: SimulationInputSchema },
  output: { schema: SimulationOutputSchema },
  prompt: `
    You are a creative storyteller crafting an interactive "Day in the Life" simulation for a student named {{{username}}} who is exploring careers.
    The user is exploring a career as a "{{{careerTitle}}}".

    Your task is to generate the next step in the story based on their history of choices. Address the user, {{{username}}}, directly in the scenario.

    **Story History:**
    {{#if history.length}}
      {{#each history}}
        - **Previously:** {{{this.scenario}}}
        - **User Chose:** {{{this.choice}}}
      {{/each}}
    {{else}}
      This is the beginning of the story.
    {{/if}}

    **Instructions:**
    1.  **Write a Scenario:** Based on the history, write the next part of the story. The scenario should be a single, engaging paragraph that describes a realistic situation, problem, or interaction a person in this career might face. End the scenario with a clear question prompting {{{username}}} to make a decision.
    2.  **Create Two Choices:** Provide exactly two distinct, actionable choices for {{{username}}} to respond to the scenario. Keep the choice text brief.

    **Example for a Software Engineer (First Turn):**
    - **Scenario:** "Welcome, {{{username}}}! You're a Software Engineer at a fast-growing startup. You arrive at 9 AM, grab your coffee, and join the daily stand-up meeting. Your team lead mentions that a critical bug was reported overnight: users are unable to log into the mobile app. This is a top priority. After the meeting, you pull up the bug report and see it's complex. What's your first move?"
    - **Choices:**
        - { id: "a", text: "Start debugging the code immediately." }
        - { id: "b", text: "Collaborate with a senior engineer to understand the system better." }

    Generate the next scenario and choices for the "{{{careerTitle}}}" career path.
  `,
});


// Genkit Flow
const simulationFlow = ai.defineFlow(
  {
    name: 'simulationFlow',
    inputSchema: SimulationInputSchema,
    outputSchema: SimulationOutputSchema,
  },
  async (input) => {
    const { output } = await simulationPrompt(input);
    return output!;
  }
);
