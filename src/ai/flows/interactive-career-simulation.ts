'use server';

/**
 * @fileOverview Implements the Interactive Career Simulation flow.
 *
 * - interactiveCareerSimulation - Generates an interactive career simulation based on user choices.
 * - InteractiveCareerSimulationInput - The input type for the interactiveCareerSimulation function.
 * - InteractiveCareerSimulationOutput - The return type for the interactiveCareerSimulation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const InteractiveCareerSimulationInputSchema = z.object({
  career: z.string().describe('The career to simulate (e.g., Software Engineer).'),
  userProfile: z.string().describe('Contextual info about the user (skills, interests).'),
  previousScenario: z.string().optional().describe('The previous scenario in the simulation.'),
  userChoice: z.string().optional().describe("The user's choice in the previous scenario."),
});
export type InteractiveCareerSimulationInput = z.infer<typeof InteractiveCareerSimulationInputSchema>;

const InteractiveCareerSimulationOutputSchema = z.object({
  scenario: z.string().describe('The current scenario in the career simulation.'),
  choices: z.array(z.string()).describe('A list of 3-4 possible choices for the user in this scenario.'),
});
export type InteractiveCareerSimulationOutput = z.infer<typeof InteractiveCareerSimulationOutputSchema>;

export async function interactiveCareerSimulation(input: InteractiveCareerSimulationInput): Promise<InteractiveCareerSimulationOutput> {
  return interactiveCareerSimulationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'interactiveCareerSimulationPrompt',
  input: {schema: InteractiveCareerSimulationInputSchema},
  output: {schema: InteractiveCareerSimulationOutputSchema},
  prompt: `You are an interactive career simulation. You will generate realistic workplace scenarios and choices for the user to experience a 'Day in the Life' of a chosen career.

The career being simulated is: {{{career}}}

User profile: {{{userProfile}}}

{{#if previousScenario}}
Here is the context from the last turn:
- Previous Scenario: "{{{previousScenario}}}"
- User's Choice: "{{{userChoice}}}"

Based on the user's choice, generate the next scenario and a new set of choices.
{{else}}
Generate the first scenario for the user's simulation.
{{/if}}

The scenario should be engaging and realistic. The choices should be distinct and relevant to the scenario.`,
});

const interactiveCareerSimulationFlow = ai.defineFlow(
  {
    name: 'interactiveCareerSimulationFlow',
    inputSchema: InteractiveCareerSimulationInputSchema,
    outputSchema: InteractiveCareerSimulationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
