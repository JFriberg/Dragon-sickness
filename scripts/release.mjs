// Puts together what the `deploy` branch holds, from a build: node scripts/release.mjs <folder> <commit>
//
// The built game as plain files, index.html at the root, with a version.json that says which commit it is
// and a short README. A site serves the folder as it is.
import { cpSync, existsSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [out = 'out', commit = 'unknown'] = process.argv.slice(2);
if (!existsSync('dist/index.html')) {
  console.error('there is no build: run "npm run build" first');
  process.exit(1);
}
rmSync(out, { recursive: true, force: true });
cpSync('dist', out, { recursive: true });
cpSync('deploy/BRANCH.md', join(out, 'README.md'));
writeFileSync(join(out, 'version.json'), JSON.stringify({ commit, built: new Date().toISOString().replace(/\.\d+Z$/, 'Z') }) + '\n');

let files = 0, bytes = 0;
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name), s = statSync(p);
    if (s.isDirectory()) walk(p);
    else {
      files++;
      bytes += s.size;
    }
  }
};
walk(out);
console.log(`${out}: ${files} files, ${(bytes / 1048576).toFixed(2)} MB, built from ${commit.slice(0, 7)}`);
