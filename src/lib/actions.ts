
'use server';

import { generateActionPlan, type GenerateActionPlanOutput } from '@/ai/flows/personalized-action-plans';
import { interactiveCareerSimulation, type InteractiveCareerSimulationOutput } from '@/ai/flows/interactive-career-simulation';
import { textToSpeech, type TextToSpeechOutput } from '@/ai/flows/tts';
import { z } from 'zod';
import { getFirestore } from 'firebase-admin/firestore';
import { adminApp } from './firebase-admin';
import { getAuth } from 'firebase/auth';
import { app } from './firebase';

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
  const auth = getAuth(app);
  const currentUser = auth.currentUser;
  
  if (!currentUser) {
    return { data: null, error: 'You must be logged in to personalize your roadmap.', milestone: null };
  }
  
  if (!adminApp) {
    return {
        data: null,
        error: 'The server is not configured for this feature. Please contact support.',
        milestone: null,
    };
  }

  const validatedFields = personalizeMilestoneSchema.safeParse({
    milestone: formData.get('milestone'),
  });

  if (!validatedFields.success) {
    return { data: null, error: 'Invalid milestone data.', milestone: null };
  }
  
  const milestone = validatedFields.data.milestone;

  try {
    const db = getFirestore(adminApp);
    const userDoc = await db.collection('users').doc(currentUser.uid).get();
    
    if (!userDoc.exists) {
        return { data: null, error: 'User profile not found.', milestone: milestone };
    }
    const userData = userDoc.data();
    const userProfile = `
        Name: ${userData?.displayName || 'User'}
        About: ${userData?.about || 'A student exploring career options.'}
    `;

    const actionPlanResult = await generateActionPlan({
        milestone,
        userProfile,
    });

    return { 
        data: actionPlanResult,
        error: null, 
        milestone: milestone 
    };

  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return { data: null, error: `Failed to generate action plan: ${errorMessage}`, milestone: milestone };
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
