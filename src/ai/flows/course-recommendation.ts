'use server';

/**
 * @fileOverview A flow that recommends courses from the Udemy API based on a topic.
 *
 * - recommendCourses - A function that fetches relevant courses.
 * - RecommendCoursesInput - The input type for the recommendCourses function.
 * - RecommendCoursesOutput - The return type for the recommendCourses function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { fetchUdemyCourses, type Course } from '@/services/udemy-service';

const RecommendCoursesInputSchema = z.object({
  topic: z.string().describe("The topic to search for courses on (e.g., 'Data Structures & Algorithms')."),
});
export type RecommendCoursesInput = z.infer<typeof RecommendCoursesInputSchema>;

const RecommendCoursesOutputSchema = z.object({
  courses: z.array(z.object({
    id: z.number(),
    title: z.string(),
    headline: z.string(),
    url: z.string(),
    image: z.string(),
    instructors: z.array(z.string()),
  })).describe('A list of recommended courses.'),
});
export type RecommendCoursesOutput = z.infer<typeof RecommendCoursesOutputSchema>;


export async function recommendCourses(input: RecommendCoursesInput): Promise<RecommendCoursesOutput> {
  return recommendCoursesFlow(input);
}


const recommendCoursesFlow = ai.defineFlow(
  {
    name: 'recommendCoursesFlow',
    inputSchema: RecommendCoursesInputSchema,
    outputSchema: RecommendCoursesOutputSchema,
  },
  async ({ topic }) => {
    const courses = await fetchUdemyCourses(topic);

    const formattedCourses = courses.map(course => ({
        id: course.id,
        title: course.title,
        headline: course.headline,
        url: course.url,
        image: course.image_240x135,
        instructors: course.visible_instructors.map(i => i.display_name),
    }));

    return {
      courses: formattedCourses,
    };
  }
);
