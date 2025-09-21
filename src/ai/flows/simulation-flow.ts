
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

// Basic validation for the API key
if (!process.env.GEMINI_API_KEY) {
  throw new Error('The GEMINI_API_KEY environment variable is missing.');
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });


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


export async function getSimulationStep(input: SimulationInput): Promise<SimulationStep> {
    const validatedInput = SimulationInputSchema.parse(input);
    const { username, careerTitle, history, choice } = validatedInput;

    let storyHistoryText = '';
    if (history && history.length > 0) {
        storyHistoryText = `
Here is the story so far:
${history.map(step => `- The user previously chose: "${step.choice}"\\n- Which resulted in this situation: "${step.narrative}"`).join('\n')}

The user has now made the following choice:
"${choice}"

Based on this new choice, generate the next step of the story. The narrative should be a logical continuation of the events.
Keep the story moving and introduce a new, realistic challenge or decision point.
If this is the final step of the story (after 3-4 turns), set isFinalStep to true and make the narrative a concluding summary of the day.
`;
    } else {
        storyHistoryText = `
This is the beginning of the simulation.
Create the opening scene for ${username}'s day as a junior-level ${careerTitle}.
The narrative should be a single, descriptive paragraph that sets the scene and presents an initial, clear challenge or task.
`;
    }

    const prompt = `
    You are a creative storyteller crafting an interactive "Day in the Life" simulation for a student named ${username}.
    The student is exploring a career as a "${careerTitle}".
    Your goal is to create a realistic and engaging workplace scenario that gives the student a feel for the job.

    ${storyHistoryText}

    The narrative should be a single, descriptive paragraph. End with a clear situation that requires a decision.
    Then, provide three distinct and meaningful choices for the user to make.
    Make one choice professionally sound, one a bit risky or unconventional, and one that's a safe but less optimal option.

    Respond ONLY with a valid JSON object that conforms to the following structure. Do not include any other text or markdown formatting.
    {
      "narrative": "The next part of the story narrative. A single, engaging paragraph.",
      "choices": [
        { "text": "The text for the first choice.", "outcome": "A brief hint at the likely outcome." },
        { "text": "The text for the second choice.", "outcome": "A brief hint at the likely outcome." },
        { "text": "The text for the third choice.", "outcome": "A brief hint at the likely outcome." }
      ],
      "isFinalStep": false
    }
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```|({[\s\S]*})/);
    if (!jsonMatch) {
      throw new Error("The AI response did not contain valid JSON.");
    }
    const cleanedJson = jsonMatch[1] || jsonMatch[2];
    const parsedOutput = JSON.parse(cleanedJson);

    const validatedOutput = SimulationStepSchema.parse(parsedOutput);
    return validatedOutput;

  } catch (error) {
    console.error("Failed to get simulation step or parse AI output:", error);
    throw new Error("The AI returned an invalid story step. Please try again.");
  }
}
