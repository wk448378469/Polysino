/** Add the files for programs to the built site: llms.txt and the standalone modules with their params. */
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { llmsText } from './llms.ts';
import { root } from './paths.ts';

const site = join(root, 'packages/viewer/dist');
await writeFile(join(site, 'llms.txt'), llmsText());
process.argv.push('--out', join(site, 'modules'));
await import('./build-mjs.ts');
