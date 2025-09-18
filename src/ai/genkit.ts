
'use server';

import {genkit, type GenkitErrorCode} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {next} from '@genkit-ai/next';

export class FirebaseError extends Error {
  constructor(
    public code: GenkitErrorCode,
    message: string
  ) {
    super(message);
    this.name = 'FirebaseError';
  }
}

export const ai = genkit({
  plugins: [
    googleAI({
      apiVersion: ['v1', 'v1beta'],
    }),
    next(),
  ],
  logSinks: [
    {
      log: (log) => {
        // Change this to a propper logger that will work on the server.
        // console.log(log);
      },
    },
  ],
  enableTracingAndMetrics: true,
});
