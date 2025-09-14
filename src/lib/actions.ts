
'use server';

import { generateActionPlan, type GenerateActionPlanOutput } from '@/ai/flows/personalized-action-plans';
import { interactiveCareerSimulation, type InteractiveCareerSimulationOutput } from '@/ai/flows/interactive-career-simulation';
import { textToSpeech, type TextToSpeechOutput } from '@/ai/flows/tts';
import { z } from 'zod';
import { getFirestore, FieldValue, addDoc, collection, doc, runTransaction } from 'firebase-admin/firestore';
import { adminApp } from '@/lib/firebase-admin';
import { getStorage } from 'firebase-admin/storage';
import { revalidatePath } from 'next/cache';
import { app } from '@/lib/firebase';
import { getFirestore as getClientFirestore } from 'firebase/firestore';


// --- Personalized Action Plan Action ---

const personalizeMilestoneSchema = z.object({
  milestone: z.string(),
  userProfile: z.string(),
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
    userProfile: formData.get('userProfile'),
  });

  if (!validatedFields.success) {
    return { data: null, error: 'Invalid user or milestone data.', milestone: null };
  }
  
  const { milestone, userProfile } = validatedFields.data;

  try {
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
    audio: TextToSpeechOutput | null;
}

export async function runSimulationStepAction(
  input: RunSimulationStepInput
): Promise<{ data: SimulationStepOutput | null; error: string | null }> {
  const validatedFields = simulationSchema.safeParse(input);

  if (!validatedFields.success) {
    return { data: null, error: 'Invalid simulation input.' };
  }
  
  const userProfile =
    "A student exploring career options. They are curious, motivated, and eager to understand the day-to-day realities of the job through practical, real-world scenarios.";


  try {
    // Step 1: Generate the simulation scenario
    const simulationResult = await interactiveCareerSimulation({
      ...validatedFields.data,
      userProfile,
    });
    
    // Step 2: Generate the audio for the scenario
    let audioResult: TextToSpeechOutput | null = null;
    try {
        audioResult = await textToSpeech({ text: simulationResult.scenario });
    } catch (audioError) {
        console.warn('TTS generation failed, but simulation continues:', audioError);
        // Non-fatal error, we can proceed without audio.
    }
    
    // Only increment stats if it's the start of a new simulation
    if (!input.previousScenario && adminApp) {
        const userId = 'guest-user-id'; // This is a placeholder for a real user ID.
        const db = getFirestore(adminApp);
        const userRef = db.collection('users').doc(userId);
        await db.runTransaction(async (transaction) => {
            const userDoc = await transaction.get(userRef);
            if (!userDoc.exists) {
                transaction.set(userRef, { stats: { simulationsCompleted: 1 } });
            } else {
                transaction.update(userRef, { 'stats.simulationsCompleted': FieldValue.increment(1) });
            }
        });
    }

    return { data: { simulation: simulationResult, audio: audioResult }, error: null };
  } catch (e) {
    console.error(e);
    return { data: null, error: 'Failed to generate the next simulation step. Please try again later.' };
  }
}

// --- Upload Milestone Media Action ---

const uploadMediaSchema = z.object({
    userId: z.string(),
    file: z.instanceof(File),
});

type UploadMediaState = {
    error: string | null;
    publicUrl: string | null;
}

export async function uploadMilestoneMediaAction(formData: FormData): Promise<UploadMediaState> {
    if (!adminApp) {
        console.warn('Firebase Admin SDK not initialized. Skipping file upload.');
        return { error: 'File upload is not configured on the server.', publicUrl: null };
    }

    const validatedFields = uploadMediaSchema.safeParse({
        userId: formData.get('userId'),
        file: formData.get('file'),
    });
    
    if (!validatedFields.success) {
        return { error: 'Invalid file or user data.', publicUrl: null };
    }

    const { userId, file } = validatedFields.data;
    const storage = getStorage(adminApp);
    
    try {
        const filePath = `images/${userId}/${Date.now()}-${file.name}`;
        const fileRef = storage.bucket(process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET).file(filePath);
        
        const fileBuffer = Buffer.from(await file.arrayBuffer());

        await fileRef.save(fileBuffer, {
            metadata: { contentType: file.type },
        });
        await fileRef.makePublic();
        
        revalidatePath('/'); // Revalidate the feed page
        return { error: null, publicUrl: fileRef.publicUrl() };
    } catch (e: any) {
        console.error("Error uploading file:", e);
        return { error: `Failed to upload file: ${e.message}`, publicUrl: null };
    }
}
