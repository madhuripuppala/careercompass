
'use server';
/**
 * @fileOverview An AI flow for generating "Day in the Life" simulation scenarios.
 *
 * - getSimulationStep - A function that returns the next step in a career simulation.
 * - SimulationInput - The input type for the getSimulationStep function.
 * - SimulationStep - The output type for the getSimulationStep function.
 */

import { z } from 'zod';
import { GoogleGenerativeAI } from '@google/generative-ai';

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


const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const basePrompt = `
    You are a creative storyteller crafting an interactive "Day in the Life" simulation for a student named {{{username}}}.
    The student is exploring a career as a "{{{careerTitle}}}".
    Your goal is to create a realistic and engaging workplace scenario that gives the student a feel for the job.
    You must return a valid JSON object that conforms to the provided output schema. Do not include any other text or markdown formatting.

    **Output Schema:**
    \`\`\`json
    {
      "narrative": "A descriptive paragraph setting the scene and presenting a challenge.",
      "choices": [
        { "text": "A clear action the user can take.", "outcome": "A very brief hint of the likely result." },
        { "text": "A second, different action.", "outcome": "A hint for this choice." },
        { "text": "A third, distinct action.", "outcome": "A hint for this choice." }
      ],
      "isFinalStep": false
    }
    \`\`\`
    
    The narrative should be a single, descriptive paragraph. End with a clear situation that requires a decision.
    Provide three distinct and meaningful choices for the user to make.
    Make one choice professionally sound, one a bit risky or unconventional, and one that's a safe but less optimal option.
`;

const initialPrompt = `
    ${basePrompt}
    This is the beginning of the simulation.
    Create the opening scene for {{{username}}}'s day as a junior-level {{{careerTitle}}}.
    The narrative should set the scene and present an initial, clear challenge or task.
`;

const followUpPrompt = `
    ${basePrompt}
    Here is the story so far:
    {{{history}}}

    The user has now made the following choice:
    "{{{choice}}}"

    Based on this new choice, generate the next step of the story. The narrative should be a logical continuation of the events.
    Keep the story moving and introduce a new, realistic challenge or decision point.
    If this is the final step of the story (after 3-4 turns), set isFinalStep to true and make the narrative a concluding summary of the day.
`;

export async function getSimulationStep(
  input: SimulationInput
): Promise<SimulationStep> {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash-latest' });
    let prompt;
    let populatedPrompt;

    if (input.history && input.history.length > 0) {
        prompt = followUpPrompt;
        const historyText = input.history.map(h => `- The user previously chose: "${h.choice}" which resulted in: "${h.narrative}"`).join('\n');
        populatedPrompt = prompt
            .replace('{{{username}}}', input.username)
            .replace('{{{careerTitle}}}', input.careerTitle)
            .replace('{{{history}}}', historyText)
            .replace('{{{choice}}}', input.choice || '');
    } else {
        prompt = initialPrompt;
        populatedPrompt = prompt
            .replace('{{{username}}}', input.username)
            .replace('{{{careerTitle}}}', input.careerTitle);
    }

    try {
        const result = await model.generateContent(populatedPrompt);
        const response = result.response;
        const text = response.text();

        try {
            const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
            const parsed = JSON.parse(cleanedText);
            return SimulationStepSchema.parse(parsed);
        } catch (parseError: any) {
            console.error("Failed to parse simulation step:", parseError, "Raw text:", text);
            throw new Error("The AI returned an invalid story step. Please try again.");
        }
    } catch (error: any) {
        console.error("Failed to get simulation step:", error);
        throw new Error("The AI returned an invalid story step. Please try again.");
    }
}
