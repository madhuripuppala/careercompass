
'use server';

import { generateActionPlan, type GenerateActionPlanOutput } from '@/ai/flows/personalized-action-plans';
import { interactiveCareerSimulation, type InteractiveCareerSimulationOutput } from '@/ai/flows/interactive-career-simulation';
import { textToSpeech, type TextToSpeechOutput } from '@/ai/flows/tts';
import { z } from 'zod';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { adminApp } from '@/lib/firebase-admin';
import { getStorage } from 'firebase-admin/storage';
import { revalidatePath } from 'next/cache';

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


// --- Create Milestone Post Action ---

const createPostSchema = z.object({
    content: z.string().min(1),
    category: z.string().min(1),
    userId: z.string(),
    file: z.instanceof(File).optional(),
});

type CreatePostState = {
    error: string | null;
    success: boolean;
}

export async function createMilestonePostAction(prevState: CreatePostState, formData: FormData): Promise<CreatePostState> {
    const validatedFields = createPostSchema.safeParse({
        content: formData.get('content'),
        category: formData.get('category'),
        userId: formData.get('userId'),
        file: formData.get('file'),
    });

    if (!validatedFields.success) {
        return { error: 'Invalid post data.', success: false };
    }

    if (!adminApp) {
        console.warn('Firebase Admin SDK is not initialized. Cannot create post with stats update. Proceeding without it.');
        // Fallback to a simpler creation method if admin is not available
        try {
          const { content, category, userId } = validatedFields.data;
          // Note: This simplified path will not support file uploads.
          // The proper implementation requires storage access, which is better handled
          // when the full admin SDK is configured.
          const db = getFirestore(); // This will fail if even client SDK is not configured, but we assume it is.
          await db.collection("posts").add({
              content,
              category,
              author: { name: 'Guest User', avatar: null, uid: userId },
              timestamp: FieldValue.serverTimestamp(),
              cheers: 0,
              notesCount: 0,
              imageUrl: '',
              cheeredBy: [],
          });
           revalidatePath('/');
           return { error: null, success: true };
        } catch (e: any) {
           console.error("Error creating post without admin SDK:", e);
           return { error: `Failed to create post: ${e.message}`, success: false };
        }
    }


    const { content, category, userId, file } = validatedFields.data;

    const db = getFirestore(adminApp);
    const storage = getStorage(adminApp);
    let publicUrl = '';
    
    try {
        if (file && file.size > 0) {
            const fileType = file.type.startsWith('image/') ? 'images' : 'videos';
            const filePath = `${fileType}/${userId}/${Date.now()}-${file.name}`;
            const fileRef = storage.bucket(process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET).file(filePath);
            
            const fileBuffer = Buffer.from(await file.arrayBuffer());

            await fileRef.save(fileBuffer, {
                metadata: { contentType: file.type },
            });
            await fileRef.makePublic();
            publicUrl = fileRef.publicUrl();
        }

        const postRef = db.collection("posts").doc();
        const userRef = db.collection('users').doc(userId);

        await db.runTransaction(async (transaction) => {
            const userDoc = await transaction.get(userRef);

            // 1. Create the new post
            transaction.set(postRef, {
                content,
                category,
                author: {
                    // In a real app, you might fetch this from the user doc or auth
                    name: 'Guest User',
                    avatar: null,
                    uid: userId,
                },
                timestamp: FieldValue.serverTimestamp(),
                cheers: 0,
                notesCount: 0,
                participants: 0,
                imageUrl: publicUrl,
                cheeredBy: [],
            });

            // 2. Update user stats
            if (!userDoc.exists) {
                transaction.set(userRef, { stats: { milestonesPosted: 1 } });
            } else {
                transaction.update(userRef, { 'stats.milestonesPosted': FieldValue.increment(1) });
            }
        });
        
        revalidatePath('/'); // Revalidate the feed page
        return { error: null, success: true };
    } catch (e: any) {
        console.error("Error creating post:", e);
        return { error: `Failed to create post: ${e.message}`, success: false };
    }
}

    