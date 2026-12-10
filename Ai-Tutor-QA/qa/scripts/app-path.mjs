import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const appPath = process.env.AI_TUTOR_APP_DIR
  ? resolve(process.env.AI_TUTOR_APP_DIR)
  : fileURLToPath(new URL('../../../Ai-Tutor/', import.meta.url));
