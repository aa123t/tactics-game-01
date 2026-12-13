import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

export function exportDirectory(source, destination) {
  mkdirSync(destination, { recursive: true });
  for (const entry of readdirSync(source, { withFileTypes: true }).sort((first, second) => first.name.localeCompare(second.name, 'en'))) {
    const input = join(source, entry.name);
    const output = join(destination, entry.name);
    if (entry.isDirectory()) exportDirectory(input, output);
    else if (entry.isFile()) writeFileSync(output, readFileSync(input));
    else throw new Error(`Only regular files and directories may be exported: ${entry.name}`);
  }
}

const repository = dirname(fileURLToPath(import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(output, { recursive: true });
exportDirectory(join(repository, 'game'), join(output, 'game'));
exportDirectory(join(repository, 'screenshots'), join(output, 'screenshots'));
const dossier = buildDossier(output, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(output, 'dossier.json'), dossier);
console.log('BRASSWAKE: deterministic game, screenshots and dossier exported.');
