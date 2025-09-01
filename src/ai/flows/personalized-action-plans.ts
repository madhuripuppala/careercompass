'use server';

/**
 * @fileOverview A flow that generates personalized action plans for a given milestone based on the user's profile.
 *
 * - generateActionPlan - A function that generates a personalized action plan for a milestone.
 * - GenerateActionPlanInput - The input type for the generateActionPlan function.
 * - GenerateActionPlanOutput - The return type for the generateActionPlan function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { searchYoutubeVideos } from '@/services/youtube';

const GenerateActionPlanInputSchema = z.object({
  milestone: z.string().describe('The high-level milestone to personalize.'),
  userProfile: z
    .string()
    .describe('The user profile context, including skills, interests, and experience.'),
});
export type GenerateActionPlanInput = z.infer<typeof GenerateActionPlanInputSchema>;

const LearningResourceSchema = z.object({
  title: z.string().describe("The title of the learning resource."),
  type: z.enum(['Video', 'Article', 'Course', 'Book']).describe("The type of resource."),
  url: z.string().url().describe("A relevant URL for the resource."),
  thumbnailUrl: z.string().url().optional().describe("A URL for a relevant thumbnail image, especially for videos."),
});

const GenerateActionPlanOutputSchema = z.object({
  actionPlan: z
    .array(z.string())
    .describe('A list of actionable sub-tasks tailored to the user.'),
  learningResources: z
    .array(LearningResourceSchema)
    .describe('A list of recommended learning resources to help the user achieve the milestone. It should include videos, articles, books, and courses.'),
});
export type GenerateActionPlanOutput = z.infer<typeof GenerateActionPlanOutputSchema>;

export async function generateActionPlan(input: GenerateActionPlanInput): Promise<GenerateActionPlanOutput> {
  return generateActionPlanFlow(input);
}


const prompt = ai.definePrompt({
  name: 'generateActionPlanPrompt',
  input: {schema: z.object({ milestone: z.string(), userProfile: z.string() })},
  output: {schema: z.object({
    actionPlan: z.array(z.string()),
    bookSuggestion: z.object({ title: z.string(), author: z.string() }),
    articleSuggestion: z.object({ title: z.string(), url: z.string().url() }),
    courseSuggestion: z.object({ title: z.string(), url: z.string().url(), provider: z.string() }),
    youtubeSearchQuery: z.string().describe('A concise, effective search query for finding relevant YouTube videos.'),
  })},
  prompt: `You are a career advisor helping students break down large milestones into actionable steps and finding them high-quality, current, and relevant learning resources.

  Based on the user's profile and the selected milestone, generate a list of specific, actionable sub-tasks that the user can follow to achieve the milestone.

  Additionally, suggest ONE high-quality Book, ONE Article/Blog post, and ONE Online Course.
  - For the book, provide the title and author.
  - For the article, provide the title and a valid URL.
  - For the course, provide the title, a valid URL, and the name of the platform (e.g., Coursera, Udemy).

  Finally, formulate a concise and effective YouTube search query that would be ideal for finding tutorial videos or helpful content related to this milestone.

  User Profile: {{{userProfile}}}
  Milestone: {{{milestone}}}
  `,
});

const generateActionPlanFlow = ai.defineFlow(
  {
    name: 'generateActionPlanFlow',
    inputSchema: GenerateActionPlanInputSchema,
    outputSchema: GenerateActionPlanOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to get a response from the AI model.');
    }

    const videoSuggestions = await searchYoutubeVideos(output.youtubeSearchQuery);
    
    const learningResources: z.infer<typeof LearningResourceSchema>[] = [
      {
        title: `Book: ${output.bookSuggestion.title} by ${output.bookSuggestion.author}`,
        type: 'Book',
        url: `https://www.google.com/search?q=${encodeURIComponent(output.bookSuggestion.title + ' by ' + output.bookSuggestion.author)}`,
      },
      {
        title: output.articleSuggestion.title,
        type: 'Article',
        url: output.articleSuggestion.url,
      },
      {
        title: `${output.courseSuggestion.title} on ${output.courseSuggestion.provider}`,
        type: 'Course',
        url: output.courseSuggestion.url,
      }
    ];

    if (videoSuggestions.length > 0) {
      // Add up to 2 videos
      const videosToAdd = videoSuggestions.slice(0, 2).map(video => ({
        ...video,
        type: 'Video' as const
      }));
      learningResources.push(...videosToAdd);
    }

    return {
      actionPlan: output.actionPlan,
      learningResources,
    };
  }
);
