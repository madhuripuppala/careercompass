'use server';

import { genkit, defineSecret } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';
import { next } from '@genkit-ai/next';

export const ai = genkit({
  plugins: [
    next(),
    googleAI({
      apiVersion: 'v1beta',
    }),
  ],
  secrets: [
    defineSecret('GEMINI_API_KEY')
  ],
});
