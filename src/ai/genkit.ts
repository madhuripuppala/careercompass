'use server';

import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';
import next from '@genkit-ai/next';

export const ai = genkit({
  plugins: [
    next(),
    googleAI({
      apiVersion: 'v1beta',
    }),
  ],
  secrets: ['GEMINI_API_KEY'],
});
