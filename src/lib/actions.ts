'use server';

import { generateActionPlan, type GenerateActionPlanOutput } from '@/ai/flows/personalized-action-plans';
import { interactiveCareerSimulation, type InteractiveCareerSimulationOutput } from '@/ai/flows/interactive-career-simulation';
import { recommendCourses, type RecommendCoursesOutput } from '@/ai/flows/course-recommendation';
import { textToSpeech, type TextToSpeechOutput } from '@/ai/flows/tts';
import { z } from 'zod';

// --- Personalized Action Plan Action ---

const personalizeMilestoneSchema = z.object({
  milestone: z.string(),
});

type PersonalizeMilestoneState = {
  data: {
    actionPlan: GenerateActionPlanOutput;
    courses: RecommendCoursesOutput;
  } | null;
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
    const milestone = validatedFields.data.milestone;

    // Run both actions in parallel for better performance
    const [actionPlanResult, coursesResult] = await Promise.all([
      generateActionPlan({
        milestone,
        userProfile,
      }),
      recommendCourses({ topic: milestone })
    ]);

    return { 
        data: {
            actionPlan: actionPlanResult,
            courses: coursesResult
        }, 
        error: null, 
        milestone: milestone 
    };

  } catch (e) {
    console.error(e);
    return { data: null, error: 'Failed to generate action plan or fetch courses. Please try again.', milestone: validatedFields.data.milestone };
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
