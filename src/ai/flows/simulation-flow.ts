
'use server';
/**
 * @fileOverview An AI flow for generating "Day in the Life" simulation scenarios.
 *
 * - getSimulationStep - A function that returns the next step in a career simulation.
 * - SimulationInput - The input type for the getSimulationStep function.
 * - SimulationStep - The output type for the getSimulationStep function.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { z } from 'genkit';

const StoryStepSchema = z.object({
  narrative: z.string().describe('A paragraph describing the current situation in the story.'),
  choice: z.string().describe('The choice that led to this narrative step.'),
});

const SimulationInputSchema = z.object({
  username: z.string().describe("The user's name."),
  careerTitle: z.string().describe('The title of the career being simulated.'),
  history: z.array(StoryStepSchema).optional().describe('The history of the story so far, as a list of narrative steps and the choices that led to them.'),
  choice: z.string().optional().describe('The user\'s most recent choice.'),
});
export type SimulationInput = z.infer<typeof SimulationInputSchema>;


const SimulationChoiceSchema = z.object({
  text: z.string().describe('The text for the choice presented to the user.'),
  outcome: z.string().describe('A brief hint at the likely outcome or skill being tested by this choice.'),
});

const SimulationStepSchema = z.object({
  narrative: z.string().describe('The next part of the story narrative. This should be a single, engaging paragraph.'),
  choices: z.array(SimulationChoiceSchema).length(3).describe('An array of exactly three choices for the user to make.'),
  isFinalStep: z.boolean().describe('Whether this is the concluding step of the simulation.'),
});
export type SimulationStep = z.infer<typeof SimulationStepSchema>;


export async function getSimulationStep(input: SimulationInput): Promise<SimulationStep> {
  return simulationFlow(input);
}


const simulationPrompt = ai.definePrompt({
  name: 'simulationPrompt',
  model: googleAI('gemini-1.5-flash'),
  input: { schema: SimulationInputSchema },
  output: { schema: SimulationStepSchema },
  prompt: `
    You are a creative storyteller crafting an interactive "Day in the Life" simulation for a student named {{{username}}}.
    The student is exploring a career as a "{{{careerTitle}}}".
    Your goal is to create a realistic and engaging workplace scenario that gives the student a feel for the job.

    {{#if history}}
    Here is the story so far:
    {{#each history}}
    - The user previously chose: "{{this.choice}}"
    - Which resulted in this situation: "{{this.narrative}}"
    {{/each}}

    The user has now made the following choice:
    "{{{choice}}}"

    Based on this new choice, generate the next step of the story. The narrative should be a logical continuation of the events.
    Keep the story moving and introduce a new, realistic challenge or decision point.
    It should be a single, descriptive paragraph. End with a clear situation that requires a decision.
    Then, provide three distinct and meaningful choices for the user to make.
    Make one choice professionally sound, one a bit risky or unconventional, and one that's a safe but less optimal option.
    If this is the final step of the story (after 3-4 turns), set isFinalStep to true and make the narrative a concluding summary of the day.

    {{else}}
    This is the beginning of the simulation.
    Create the opening scene for {{{username}}}'s day as a junior-level {{{careerTitle}}}.
    The narrative should be a single, descriptive paragraph that sets the scene and presents an initial, clear challenge or task.
    Then, provide three distinct and meaningful choices for the user to make to start their day.
    {{/if}}

    Respond ONLY with the JSON object in the specified format.
  `,
});

const simulationFlow = ai.defineFlow(
  {
    name: 'simulationFlow',
    inputSchema: SimulationInputSchema,
    outputSchema: SimulationStepSchema,
  },
  async (input) => {
    const { output } = await simulationPrompt(input);
    return output!;
  }
);
