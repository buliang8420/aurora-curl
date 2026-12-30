/**
 * Aurora Curl is a four-end curling match against Aurora, played on a
 * moonlit sheet of ice. This entry packages the offline browser game and
 * its screenshots for Makefun. Run serve.ts for local play.
 */
import {
  closeSync, cpSync, existsSync, lstatSync, mkdirSync, openSync,
  readdirSync, readSync, writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { buildDossier, DossierError, INDEX_HTML_MAX_BYTES } from './vendor/makefun-game.ts';

const source = import.meta.dirname;
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const minimumPageBytes = 1024;
const limits = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function checkGame() {
  const page = lstatSync(join(source, 'game', 'index.html'), { throwIfNoEntry: false });
  if (!page) throw new Error('Missing game/index.html');
  if (!page.isFile()) throw new Error('Expected a regular file at game/index.html');
  if (page.size < minimumPageBytes) {
    throw new Error(`game/index.html is only ${page.size} bytes. Expected at least ${minimumPageBytes} bytes.`);
  }
}

function copyBundle() {
  mkdirSync(output, { recursive: true });
  cpSync(join(source, 'game'), join(output, 'game'), { recursive: true });
  const photos = join(source, 'screenshots');
  const destination = join(output, 'screenshots');
  mkdirSync(destination, { recursive: true });
  if (existsSync(photos)) cpSync(photos, destination, { recursive: true });
}

function hasImageHeader(path: string) {
  const header = Buffer.alloc(8);
  const file = openSync(path, 'r');
  try {
    readSync(file, header, 0, header.length, 0);
  } finally {
    closeSync(file);
  }
  const signature = header.toString('hex');
  return signature === '89504e470d0a1a0a' || signature.startsWith('ffd8ff');
}

// The dossier builder reports the first violation. Check the remaining
// files on failure so a single run can identify several fixes.
function reportBundleIssues() {
  const game = join(output, 'game');
  const paths = readdirSync(game, { recursive: true });
  let bytes = 0;
  const checkLimit = (label: string, value: number, max: number) => {
    if (value > max) console.error(`${label}: ${value} exceeds the limit of ${max}`);
  };
  checkLimit('Game entries', paths.length, limits.game_max_files);
  for (const path of paths) {
    const item = lstatSync(join(game, path));
    checkLimit(`game/${path} path bytes`, Buffer.byteLength(path), limits.game_path_max_bytes);
    if (item.isFile()) {
      bytes += item.size;
      if (path === 'index.html') checkLimit('game/index.html bytes', item.size, INDEX_HTML_MAX_BYTES);
    } else if (!item.isDirectory()) {
      console.error(`Unsupported game entry: ${path}`);
    }
  }
  checkLimit('Total game bytes', bytes, limits.game_max_bytes);

  const folder = join(output, 'screenshots');
  const images = readdirSync(folder, { withFileTypes: true })
    .filter(entry => entry.isFile() && !entry.name.startsWith('.'));
  if (!images.length) console.error('Add a PNG or JPEG to screenshots/');
  checkLimit('Screenshot count', images.length, limits.screenshots.max);
  for (const { name } of images) {
    const path = join(folder, name);
    if (!/^[a-z0-9_][a-z0-9_.-]{0,127}$/i.test(name)) console.error(`Invalid screenshot name: ${name}`);
    checkLimit(`${name} bytes`, lstatSync(path).size, limits.screenshots.max_bytes);
    if (!hasImageHeader(path)) console.error(`${name} needs a PNG or JPEG header`);
  }
}

function build() {
  console.log('Aurora Curl: checking game/index.html');
  checkGame();
  console.log('Aurora Curl: preparing game bundle');
  copyBundle();
  console.log('Aurora Curl: validating files and writing dossier.json');
  const dossier = buildDossier(output, limits);
  writeFileSync(join(output, 'dossier.json'), dossier);
  console.log(`Aurora Curl: bundle ready in ${output}`);
}

try {
  build();
} catch (error) {
  process.exitCode = 1;
  console.error('Aurora Curl: build failed:', error instanceof Error ? error.message : error);
  if (error instanceof DossierError) reportBundleIssues();
}
