// Tide Rush — entry program (Node 22, standard library only).
// Copies game/ and screenshots/ into /output and writes dossier.json
// with buildDossier from vendor/makefun-game.ts. Deterministic: two
// runs write byte-identical bytes (no timestamps, no randomness).

import { buildDossier } from './vendor/makefun-game.ts';
import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The grader owns /output itself (a root-owned mount point) and runs us
// as an unprivileged user, so we must never rm/chmod/rename outDir itself.
// Create it if missing, then clear only the entries INSIDE it.
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}
mkdirSync(join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });

cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

// The grader reads /output as a different user, so every file we leave
// there must be world-readable (0644) and every directory world-readable
// and enterable (0755). Copied files keep their source modes (0444 from
// the read-only repo) and mkdirSync follows the process umask, so set
// modes explicitly. Never touch outDir itself — only the entries inside it.
function chmodTree(dir: string): void {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      chmodTree(path);
      chmodSync(path, 0o755);
    } else {
      chmodSync(path, 0o644);
    }
  }
}
chmodTree(outDir);
