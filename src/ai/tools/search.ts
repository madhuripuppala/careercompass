'use server';
/**
 * @fileOverview A tool for searching for public figures using the Google Custom Search API.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import fetch from 'node-fetch';

export const searchPublicFigure = ai.defineTool(
  {
    name: 'searchPublicFigure',
    description: 'Searches for a real, public figure who is inspirational for a given field or topic. Use this to find a person before generating a profile.',
    inputSchema: z.object({
      query: z.string().describe('The search query, e.g., "successful data scientist" or "founder of a healthcare startup".'),
    }),
    outputSchema: z.object({
      name: z.string().describe("The person's full name."),
      description: z.string().describe("A brief, one-sentence description of who they are."),
      profileUrl: z.string().url().describe('A URL to a reliable profile page, like Wikipedia or an official website.'),
    }),
  },
  async (input) => {
    console.log(`Searching for public figure with query: ${input.query}`);

    const API_KEY = process.env.GOOGLE_CUSTOM_SEARCH_API_KEY || 'YOUR_API_KEY';
    const CX_ID = process.env.GOOGLE_CUSTOM_SEARCH_CX_ID || 'YOUR_CX_ID';

    if (API_KEY === 'YOUR_API_KEY' || CX_ID === 'YOUR_CX_ID') {
        console.warn("Google Custom Search API key or CX ID not configured. Returning mock data.");
        // Fallback to mock data if API keys are not set.
        if (input.query.toLowerCase().includes('software') || input.query.toLowerCase().includes('engineer')) {
            return {
                name: 'Vikram Singh',
                description: 'Senior Software Engineer at InnovateTech, known for his work on scalable cloud infrastructure.',
                profileUrl: 'https://en.wikipedia.org/wiki/Software_engineering',
            };
        } else {
            return {
                name: 'Aditya Mehta',
                description: 'Principal Data Scientist at DataDriven Inc., an expert in predictive modeling and machine learning.',
                profileUrl: 'https://en.wikipedia.org/wiki/Data_science',
            };
        }
    }

    const url = `https://www.googleapis.com/customsearch/v1?key=${API_KEY}&cx=${CX_ID}&q=${encodeURIComponent(input.query)}`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Google Custom Search API request failed with status ${response.status}`);
        }
        const data: any = await response.json();

        if (data.items && data.items.length > 0) {
            const firstResult = data.items[0];
            return {
                name: firstResult.title,
                description: firstResult.snippet,
                profileUrl: firstResult.link,
            };
        } else {
            throw new Error('No search results found.');
        }
    } catch (error) {
        console.error('Error calling Google Custom Search API:', error);
        throw new Error('Failed to retrieve search results.');
    }
  }
);
