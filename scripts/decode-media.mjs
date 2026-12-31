import { mkdirSync, readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
for (const [srcDir,outDir] of [['media-src/redesign','public/media/redesign'],['media-src/videos','public/media/videos']]) {
  if (!existsSync(srcDir)) continue;
  mkdirSync(outDir,{recursive:true});
  for (const name of readdirSync(srcDir)) {
    if (!name.endsWith('.b64')) continue;
    const data=Buffer.from(readFileSync(join(srcDir,name),'utf8'),'base64');
    writeFileSync(join(outDir,name.slice(0,-4)),data);
    console.log(`decoded ${name} -> ${outDir}/${name.slice(0,-4)} (${data.length} bytes)`);
  }
}
