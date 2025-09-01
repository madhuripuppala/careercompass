'use server';
/**
 * @fileOverview Defines a Genkit tool for searching YouTube videos.
 */
import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { searchYoutubeVideos } from '@/services/youtube';

export const youtubeSearchTool = ai.defineTool(
  {
    name: 'searchYoutubeVideos',
    description: 'Search for YouTube videos based on a query. Returns a list of the most relevant videos with their titles, URLs, and thumbnails.',
    inputSchema: z.object({
        query: z.string().describe('The search query for YouTube.'),
    }),
    outputSchema: z.array(
      z.object({
        title: z.string(),
        url: z.string().url(),
        thumbnailUrl: z.string().url(),
      })
    ),
  },
  async (input) => {
    return searchYoutubeVideos(input.query);
  }
);
