
'use server';
/**
 * @fileOverview An AI flow for generating "Day in the Life" simulation scenarios.
 *
 * - getSimulationStep - A function that returns the next step in a career simulation.
 * - SimulationInput - The input type for the getSimulationStep function.
 * - SimulationStep - The output type for the getSimulationStep function.
 */

import { z } from 'zod';
import { ai } from '@/ai/genkit';
import { geminiPro } from '@genkit-ai/googleai';


const StoryStepSchema = z.object({
  narrative: z.string(),
  choice: z.string(),
});

const SimulationInputSchema = z.object({
  username: z.string(),
  careerTitle: z.string(),
  history: z.array(StoryStepSchema).optional(),
  choice: z.string().optional(),
});
export type SimulationInput = z.infer<typeof SimulationInputSchema>;

const SimulationChoiceSchema = z.object({
  text: z.string(),
  outcome: z.string(),
});

const SimulationStepSchema = z.object({
  narrative: z.string(),
  choices: z.array(SimulationChoiceSchema).length(3),
  isFinalStep: z.boolean(),
});
export type SimulationStep = z.infer<typeof SimulationStepSchema>;


const simulationPrompt = ai.definePrompt({
    name: 'simulationPrompt',
    model: geminiPro,
    input: { schema: SimulationInputSchema },
    output: { schema: SimulationStepSchema },
    prompt: `
    You are a creative storyteller crafting an interactive "Day in the Life" simulation for a student named {{username}}.
    The student is exploring a career as a "{{careerTitle}}".
    Your goal is to create a realistic and engaging workplace scenario that gives the student a feel for the job.
    You must return a valid JSON object that conforms to the provided output schema. Do not include any other text or markdown formatting.

    {{#if history}}
    Here is the story so far:
    {{#each history}}
    - The user previously chose: "{{this.choice}}" which resulted in: "{{this.narrative}}"
    {{/each}}

    The user has now made the following choice:
    "{{choice}}"

    Based on this new choice, generate the next step of the story. The narrative should be a logical continuation of the events.
    Keep the story moving and introduce a new, realistic challenge or decision point.
    If this is the final step of the story (after 3-4 turns), set isFinalStep to true and make the narrative a concluding summary of the day.
    {{else}}
    This is the beginning of the simulation.
    Create the opening scene for {{username}}'s day as a junior-level {{careerTitle}}.
    The narrative should set the scene and present an initial, clear challenge or task.
    {{/if}}
    
    The narrative should be a single, descriptive paragraph. End with a clear situation that requires a decision.
    Provide three distinct and meaningful choices for the user to make.
    Make one choice professionally sound, one a bit risky or unconventional, and one that's a safe but less optimal option.
`,
    config: {
        generationConfig: {
            responseMimeType: 'application/json',
        }
    }
});


const simulationFlow = ai.defineFlow(
  {
    name: 'simulationFlow',
    inputSchema: SimulationInputSchema,
    outputSchema: SimulationStepSchema,
  },
  async (input) => {
    const { output } = await simulationPrompt(input);
    if (!output) {
      throw new Error('Simulation step generation failed.');
    }
    return output;
  }
);


export async function getSimulationStep(
  input: SimulationInput
): Promise<SimulationStep> {
    try {
        return await simulationFlow(input);
    } catch (e: any) {
        console.error(`Error in getSimulationStep: ${e.message}`, e);
        
        // Re-throw a more informative error
        if (e.cause && e.cause.status) {
            throw new Error(`AI operation failed with status ${e.cause.status}: ${e.cause.statusText}`);
        } else if (e instanceof z.ZodError) {
            throw new Error(`AI response validation failed: ${e.message}`);
        }
        
        throw new Error(`AI operation failed: ${e.message}`);
    }
}
