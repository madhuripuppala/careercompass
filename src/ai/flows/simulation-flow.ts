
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
const model = genAI.getGenerativeModel({ 
    model: 'gemini-1.5-flash-latest',
    generationConfig: {
        responseMimeType: 'application/json',
    }
});

const promptTemplate = `
    You are a creative storyteller crafting an interactive "Day in the Life" simulation for a student named {{username}}.
    The student is exploring a career as a "{{careerTitle}}".
    Your goal is to create a realistic and engaging workplace scenario that gives the student a feel for the job.
    You must return a valid JSON object that conforms to the provided output schema. Do not include any other text or markdown formatting.

    **Output Schema:**
    \`\`\`json
    {
      "narrative": "A descriptive paragraph setting the scene and presenting a challenge.",
      "choices": [
        { "text": "A professionally sound choice.", "outcome": "A brief hint about the result." },
        { "text": "A risky or unconventional choice.", "outcome": "A brief hint about the result." },
        { "text": "A safe but less optimal choice.", "outcome": "A brief hint about the result." }
      ],
      "isFinalStep": false
    }
    \`\`\`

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
`;

function buildPrompt(input: SimulationInput): string {
    let prompt = promptTemplate
        .replace('{{username}}', input.username)
        .replace('{{careerTitle}}', input.careerTitle);

    if (input.history && input.history.length > 0) {
        const historyStr = input.history.map(h => `- The user previously chose: "${h.choice}" which resulted in: "${h.narrative}"`).join('\n');
        prompt = prompt
            .replace('{{#if history}}...{{/if}}', `Here is the story so far:\n${historyStr}\n\nThe user has now made the following choice:\n"${input.choice}"`)
            .replace('{{#else}}...{{/if}}', '');
    } else {
        prompt = prompt
            .replace('{{#if history}}...{{/if}}', '')
            .replace('{{#else}}...{{/if}}', `This is the beginning of the simulation.\nCreate the opening scene for ${input.username}'s day as a junior-level ${input.careerTitle}.\nThe narrative should set the scene and present an initial, clear challenge or task.`);
    }

    return prompt.replace(/\{\{.*?\}\}/g, ''); // Clean up any remaining template tags
}


export async function getSimulationStep(
  input: SimulationInput
): Promise<SimulationStep> {
    const populatedPrompt = buildPrompt(input);
    try {
        const result = await model.generateContent(populatedPrompt);
        const response = result.response;
        const text = response.text();
        
        const cleanedText = text.replace(/^```json\s*/, '').replace(/```\s*$/, '').trim();

        try {
            const parsed = JSON.parse(cleanedText);
            return SimulationStepSchema.parse(parsed);
        } catch (parseError: any) {
            console.error("Failed to parse or validate simulation step AI output.", {
                rawText: text,
                cleanedText: cleanedText,
                parseErrorMessage: parseError.message,
            });
            throw new Error(`The AI returned an invalid simulation format. Raw output: ${cleanedText}`);
        }

    } catch (e: any) {
        console.error(`Error in getSimulationStep: ${e.message}`, e);
        
        // Handle rate limiting and other API errors with a graceful fallback.
        if (e.message.includes('429')) {
             return {
                narrative: `You've arrived for your first day as a ${input.careerTitle}. Your manager greets you with a smile, but the team's project board is filled with urgent tasks. Your first assignment just landed on your desk: a critical bug has been reported in the main application. The pressure is on! (Our AI is currently busy, so we're using a default scenario.)`,
                choices: [
                    { text: "Dive right into the code to find the bug's source.", outcome: "A direct approach." },
                    { text: "First, try to replicate the bug yourself to understand its behavior.", outcome: "A methodical approach." },
                    { text: "Ask a senior team member for guidance on where to start.", outcome: "A collaborative approach." }
                ],
                isFinalStep: false,
            };
        }

        throw new Error(`AI operation failed: ${e.message}`);
    }
}
