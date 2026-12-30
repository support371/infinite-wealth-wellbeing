// Redesign media is stored base64-encoded (media-src/) so it can be committed
// through text-only tooling; decode into public/ before the Vite build.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const srcDir = 'media-src/redesign';
const outDir = 'public/media/redesign';
mkdirSync(outDir, { recursive: true });
for (const name of readdirSync(srcDir)) {
  if (!name.endsWith('.b64')) continue;
  const data = Buffer.from(readFileSync(join(srcDir, name), 'utf8'), 'base64');
  writeFileSync(join(outDir, name.slice(0, -4)), data);
  console.log(`decoded ${name} -> ${outDir}/${name.slice(0, -4)} (${data.length} bytes)`);
}
