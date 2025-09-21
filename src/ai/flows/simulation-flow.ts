
'use server';
/**
 * @fileOverview An AI flow for generating "Day in the Life" simulation scenarios.
 *
 * - getSimulationStep - A function that returns the next step in a career simulation.
 * - SimulationInput - The input type for the getSimulationStep function.
 * - SimulationStep - The output type for the getSimulationStep function.
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { z } from 'zod';

if (!process.env.GEMINI_API_KEY) {
  throw new Error('GEMINI_API_KEY is not set');
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({
  model: 'gemini-1.5-flash-latest',
  generationConfig: {
    responseMimeType: 'application/json',
  },
});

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


function getSimulationPrompt(input: SimulationInput): string {
    let historyBlock = '';
    if (input.history && input.history.length > 0) {
        const historyItems = input.history.map(h => 
            `- The user previously chose: "${h.choice}"\n- Which resulted in this situation: "${h.narrative}"`
        ).join('\n');

        historyBlock = `
Here is the story so far:
${historyItems}

The user has now made the following choice:
"${input.choice}"

Based on this new choice, generate the next step of the story. The narrative should be a logical continuation of the events.
Keep the story moving and introduce a new, realistic challenge or decision point.
If this is the final step of the story (after 3-4 turns), set isFinalStep to true and make the narrative a concluding summary of the day.
`;
    } else {
        historyBlock = `
This is the beginning of the simulation.
Create the opening scene for ${input.username}'s day as a junior-level ${input.careerTitle}.
The narrative should be a single, descriptive paragraph that sets the scene and presents an initial, clear challenge or task.
`;
    }

    return `
    You are a creative storyteller crafting an interactive "Day in the Life" simulation for a student named ${input.username}.
    The student is exploring a career as a "${input.careerTitle}".
    Your goal is to create a realistic and engaging workplace scenario that gives the student a feel for the job.

    ${historyBlock}

    The narrative should be a single, descriptive paragraph. End with a clear situation that requires a decision.
    Then, provide three distinct and meaningful choices for the user to make.
    Make one choice professionally sound, one a bit risky or unconventional, and one that's a safe but less optimal option.
    
    Your output MUST be a JSON object that follows this Zod schema:
    ${JSON.stringify(SimulationStepSchema.shape)}
  `;
}


export async function getSimulationStep(
  input: SimulationInput
): Promise<SimulationStep> {
    const prompt = getSimulationPrompt(input);
    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        const parsed = JSON.parse(text);

        const validation = SimulationStepSchema.safeParse(parsed);

        if (!validation.success) {
            console.error("AI output validation failed:", validation.error);
            throw new Error("The AI returned an invalid story step format.");
        }
        return validation.data;
    } catch (error) {
        console.error("Failed to get simulation step or parse AI output:", error);
        throw new Error("The AI returned an invalid story step. Please try again.");
    }
}
