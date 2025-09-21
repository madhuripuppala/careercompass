
/**
 * @fileOverview Centralized Genkit configuration.
 *
 * This file initializes the Genkit AI platform with the necessary plugins,
 * making a configured `ai` object available to all other modules.
 * This approach avoids re-initializing Genkit in every AI flow.
 */
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';

// Initialize the Genkit AI platform with the Google AI plugin.
// This `ai` object will be used to define flows, prompts, and models.
export const ai = genkit({
  plugins: [
    googleAI({
      apiVersion: 'v1beta',
    }),
  ],
});
