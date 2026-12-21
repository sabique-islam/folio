import { cp, mkdir, readFile, rm, watch, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const dist = join(root, 'dist');
const firefoxDist = join(root, 'dist-firefox');
const watchMode = process.argv.includes('--watch');

async function copyStatic() {
  await mkdir(dist, { recursive: true });
  await cp(join(src, 'manifest.json'), join(dist, 'manifest.json'));
  await cp(join(src, 'popup'), join(dist, 'popup'), { recursive: true });
  await cp(join(src, 'shared'), join(dist, 'shared'), { recursive: true });
  await cp(join(src, 'assets'), join(dist, 'assets'), { recursive: true });
  await mkdir(join(dist, 'content'), { recursive: true });
  await cp(join(src, 'content', 'notion-tokens.css'), join(dist, 'content', 'notion-tokens.css'));
  await cp(join(src, 'content', 'notion-page.css'), join(dist, 'content', 'notion-page.css'));
}

async function bundleScripts() {
  const shared = {
    bundle: true,
    format: 'iife',
    target: ['chrome123', 'firefox142'],
    logLevel: 'info'
  };
  await esbuild.build({
    ...shared,
    entryPoints: [join(src, 'content', 'main.js')],
    outfile: join(dist, 'content.js')
  });
  await esbuild.build({
    ...shared,
    entryPoints: [join(src, 'background', 'main.js')],
    outfile: join(dist, 'background.js')
  });
}

async function writeFirefoxDist() {
  await rm(firefoxDist, { recursive: true, force: true });
  await cp(dist, firefoxDist, { recursive: true });
  const manifest = JSON.parse(await readFile(join(firefoxDist, 'manifest.json'), 'utf8'));
  manifest.background = { scripts: ['background.js'] };
  await writeFile(join(firefoxDist, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
}

async function build() {
  await rm(dist, { recursive: true, force: true });
  await copyStatic();
  await bundleScripts();
  await writeFirefoxDist();
}

await build();

if (watchMode) {
  const watcher = watch(src, { recursive: true });
  console.log('Watching src/ for changes');
  for await (const event of watcher) {
    if (!event.filename) continue;
    try {
      await build();
      console.log(`Rebuilt after ${event.filename}`);
    } catch (error) {
      console.error(error);
    }
  }
}
