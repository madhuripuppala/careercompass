
/**
 * `dev.ts` is a development-only file that is not included in production builds.
 */
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {nextPlugin} from '@genkit-ai/next';

export default genkit({
  plugins: [
    googleAI(),
    nextPlugin(),
  ],
  logLevel: 'debug',
  enableTracingAndMetrics: true,
});
