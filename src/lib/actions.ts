'use server';

import { generateActionPlan, type GenerateActionPlanOutput } from '@/ai/flows/personalized-action-plans';
import { interactiveCareerSimulation, type InteractiveCareerSimulationOutput } from '@/ai/flows/interactive-career-simulation';
import { recommendCareer, type RecommendCareerOutput } from '@/ai/flows/career-recommendation';
import { textToSpeech, type TextToSpeechOutput } from '@/ai/flows/tts';
import { z } from 'zod';
import { getStorage, ref, getDownloadURL } from "firebase/storage";
import { app } from './firebase';


// --- Get Signed Upload URL Action ---
// This action has been removed as it's no longer the right approach.
// We will call the firebase storage SDK directly from the component.
// Kept the file for other server actions.

// --- Personalized Action Plan Action ---

const personalizeMilestoneSchema = z.object({
  milestone: z.string(),
});

type PersonalizeMilestoneState = {
  data: GenerateActionPlanOutput | null;
  error: string | null;
  milestone: string | null;
};

export async function personalizeMilestoneAction(
  prevState: PersonalizeMilestoneState,
  formData: FormData
): Promise<PersonalizeMilestoneState> {
  const validatedFields = personalizeMilestoneSchema.safeParse({
    milestone: formData.get('milestone'),
  });

  if (!validatedFields.success) {
    return { data: null, error: 'Invalid milestone data.', milestone: null };
  }

  const userProfile =
    "A student interested in web development with basic knowledge of HTML, CSS, and JavaScript. Wants to become a full-stack developer.";

  try {
    const result = await generateActionPlan({
      milestone: validatedFields.data.milestone,
      userProfile,
    });
    return { data: result, error: null, milestone: validatedFields.data.milestone };
  } catch (e) {
    console.error(e);
    return { data: null, error: 'Failed to generate action plan. Please try again.', milestone: validatedFields.data.milestone };
  }
}

// --- Interactive Career Simulation Action ---

const simulationSchema = z.object({
  career: z.string(),
  previousScenario: z.string().optional(),
  userChoice: z.string().optional(),
});

type RunSimulationStepInput = z.infer<typeof simulationSchema>;
type SimulationStepOutput = {
    simulation: InteractiveCareerSimulationOutput;
    audio: TextToSpeechOutput;
}

export async function runSimulationStepAction(
  input: RunSimulationStepInput
): Promise<{ data: SimulationStepOutput | null; error: string | null }> {
  const validatedFields = simulationSchema.safeParse(input);

  if (!validatedFields.success) {
    return { data: null, error: 'Invalid simulation input.' };
  }

  const userProfile =
    "A student with an interest in the selected career, eager to learn through practical scenarios.";

  try {
    const simulationResult = await interactiveCareerSimulation({
      ...validatedFields.data,
      userProfile,
    });

    const audioResult = await textToSpeech({ text: simulationResult.scenario });

    return { data: { simulation: simulationResult, audio: audioResult }, error: null };
  } catch (e) {
    console.error(e);
    return { data: null, error: 'Failed to generate the next simulation step. Please try again later.' };
  }
}

// --- Career Recommendation Action ---
// This is called directly from the client component, so we don't need a useActionState hook here.
// The `recommendCareer` flow is exported and can be used as a server action.
