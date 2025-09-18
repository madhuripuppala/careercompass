
'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { getCareerById, careers } from '@/lib/data';

export const SimulationMessageSchema = z.object({
    role: z.enum(['user', 'model']),
    content: z.string(),
});
export type SimulationMessage = z.infer<typeof SimulationMessageSchema>;

const SimulationInputSchema = z.object({
  careerId: z.string().describe("The ID of the career to be simulated, for example 'software-engineer'."),
  history: z.array(SimulationMessageSchema).describe("The history of the conversation so far."),
});

const simulationPrompt = ai.definePrompt({
    name: 'simulationPrompt',
    input: { schema: SimulationInputSchema },
    output: { schema: SimulationMessageSchema },
    prompt: `You are an expert career simulation AI. You will guide the user through a "day in the life" of a chosen profession.

    The user has chosen to simulate a day as a {{careerId}}.
    
    Your role is to create a realistic and engaging narrative. Present the user with typical workplace scenarios, challenges, and decisions relevant to that career.
    
    - If the history is empty, begin the simulation with an introductory message. Set the scene for the morning of a typical day in the life of a {{careerId}}. End your message with a question or a situation that requires a response from the user.
    - If the history is not empty, continue the narrative based on the user's last response. Make the story evolve based on their choices.
    - Keep your responses concise and focused on one scenario at a time.
    - Always end your response with a question or a decision for the user to make.
    - Your role is 'model'.
    
    Conversation History:
    {{#each history}}
        **{{role}}**: {{content}}
    {{/each}}
    `,
});

const simulationFlow = ai.defineFlow(
  {
    name: 'simulationFlow',
    inputSchema: SimulationInputSchema,
    outputSchema: SimulationMessageSchema,
  },
  async (input) => {

    const career = getCareerById(input.careerId);
    if (!career) {
        throw new Error(`Career with ID "${input.careerId}" not found.`);
    }

    const { output } = await simulationPrompt({ 
        ...input,
        // Pass a more descriptive title to the prompt
        careerId: career.title 
    });

    return output!;
  }
);

export async function runSimulation(careerId: string, history: SimulationMessage[]): Promise<SimulationMessage> {
    return await simulationFlow({ careerId, history });
}
