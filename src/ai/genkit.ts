
'use server';
/**
 * @fileOverview Centralized Genkit initialization.
 *
 * This file configures and exports a global `ai` object that is used by all AI flows.
 */

import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';

// Initialize Genkit with the Google AI plugin.
// This single `ai` object is imported and used by all flows.
export const ai = genkit({
  plugins: [googleAI({
    // Specify the API version to use.
    apiVersion: 'v1beta'
  })],
});
