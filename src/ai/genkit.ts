import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';
import { next } from '@genkit-ai/next';

import { defineSecret } from 'genkit/config';

defineSecret('GEMINI_API_KEY');

export const ai = genkit({
  plugins: [
    next(),
    googleAI({
      apiVersion: 'v1beta',
    }),
  ],
  logLevel: 'debug',
  enableTracingAndMetrics: true,
});
