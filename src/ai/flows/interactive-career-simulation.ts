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
  userChoice: z.string().optional().describe('The user\'s choice in the previous scenario.'),
});
export type InteractiveCareerSimulationInput = z.infer<typeof InteractiveCareerSimulationInputSchema>;

const InteractiveCareerSimulationOutputSchema = z.object({
  scenario: z.string().describe('The current scenario in the career simulation.'),
  choices: z.array(z.string()).describe('Possible choices for the user in this scenario.'),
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

Previous scenario: {{{previousScenario}}}
User's choice in the previous scenario: {{{userChoice}}}

Based on the above information, generate the next scenario and a list of possible choices for the user. The scenario should be engaging and realistic. The choices should be distinct and relevant to the scenario.  Structure your response in the following format:

Scenario: [The generated scenario]
Choices: [Choice 1, Choice 2, Choice 3]`,
});

const interactiveCareerSimulationFlow = ai.defineFlow(
  {
    name: 'interactiveCareerSimulationFlow',
    inputSchema: InteractiveCareerSimulationInputSchema,
    outputSchema: InteractiveCareerSimulationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);

    // Parse the output to extract the scenario and choices
    const scenarioMatch = output?.text?.match(/Scenario: (.*)/);
    const choicesMatch = output?.text?.match(/Choices: \[(.*)\]/);

    const scenario = scenarioMatch ? scenarioMatch[1].trim() : 'No scenario generated.';
    const choicesString = choicesMatch ? choicesMatch[1].trim() : '';
    const choices = choicesString ? choicesString.split(',').map(choice => choice.trim()) : [];

    return {
      scenario: scenario,
      choices: choices,
    };
  }
);
