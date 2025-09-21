
'use server';
/**
 * @fileoverview This file initializes the Genkit AI platform with the Google AI plugin.
 *
 * It configures a global `ai` object that is used throughout the application
 * to define and run AI flows, prompts, and tools.
 */

import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';

// Initialize the Genkit AI platform with the Google AI plugin.
// This makes Google's AI models, like Gemini, available for use in the application.
export const ai = genkit({
  plugins: [
    googleAI({
      // The GEMINI_API_KEY is required for authentication. It's set as an
      // environment variable to keep it secure.
      apiKey: process.env.GEMINI_API_KEY,
    }),
  ],
});
