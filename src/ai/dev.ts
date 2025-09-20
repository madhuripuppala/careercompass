import { nextDev } from '@genkit-ai/next';
import { run } from 'genkit/dev';
import config from '../../next.config.mjs';

run(nextDev(config));
