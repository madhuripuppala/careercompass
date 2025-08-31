'use server';

import { generateActionPlan, type GenerateActionPlanOutput } from '@/ai/flows/personalized-action-plans';
import { interactiveCareerSimulation, type InteractiveCareerSimulationOutput } from '@/ai/flows/interactive-career-simulation';
import { z } from 'zod';
import { getStorage } from 'firebase-admin/storage';
import { getFirebaseAdminApp } from './firebase-admin';

// --- Get Signed Upload URL Action ---

const getSignedUrlSchema = z.object({
  contentType: z.string(),
  size: z.number(),
  uid: z.string(),
  fileName: z.string(),
});

export async function getSignedUploadUrlAction(
  input: z.infer<typeof getSignedUrlSchema>
): Promise<{ data: string | null; error: string | null }> {
    const validatedFields = getSignedUrlSchema.safeParse(input);

    if (!validatedFields.success) {
        return { data: null, error: 'Invalid input.' };
    }

    const { contentType, uid, fileName } = validatedFields.data;

    try {
        getFirebaseAdminApp();
        const bucket = getStorage().bucket();
        const filePath = `images/${uid}/${Date.now()}-${fileName}`;
        const file = bucket.file(filePath);
        
        const [url] = await file.getSignedUrl({
            version: 'v4',
            action: 'write',
            expires: Date.now() + 15 * 60 * 1000, // 15 minutes
            contentType,
        });

        return { data: url, error: null };

    } catch (e: any) {
        console.error('Error getting signed URL', e);
        return { data: null, error: 'Failed to get upload URL. Please try again.' };
    }
}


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

export async function runSimulationStepAction(
  input: RunSimulationStepInput
): Promise<{ data: InteractiveCareerSimulationOutput | null; error: string | null }> {
  const validatedFields = simulationSchema.safeParse(input);

  if (!validatedFields.success) {
    return { data: null, error: 'Invalid simulation input.' };
  }

  const userProfile =
    "A student with an interest in the selected career, eager to learn through practical scenarios.";

  try {
    const result = await interactiveCareerSimulation({
      ...validatedFields.data,
      userProfile,
    });
    return { data: result, error: null };
  } catch (e) {
    console.error(e);
    return { data: null, error: 'Failed to generate the next simulation step. Please try again later.' };
  }
}
