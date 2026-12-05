#!/usr/bin/env node
/**
 * GS Academy CLI — small, dependency-free helper for local work and CI.
 *
 *   node scripts/gs.mjs <command>
 *
 * Commands:
 *   doctor     Check Node version, required files, env and docs
 *   build      Type-check + production build
 *   dev        Start the Vite dev server
 *   preview    Serve the production build
 *   size       Report the size of dist/index.html (raw + gzip)
 *   clean      Remove dist/
 *   env        Create .env from .env.example if missing
 *   test       Run Vitest unit tests
 *   tasks      Print open items from TASKS.md
 *   pipeline   Run the full local pipeline: doctor → typecheck → test → build → size
 *   help       Show this help
 */
import { execSync, spawn } from 'node:child_process';
import { existsSync, readFileSync, rmSync, copyFileSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const c = {
  g: (s) => `\x1b[32m${s}\x1b[0m`,
  r: (s) => `\x1b[31m${s}\x1b[0m`,
  y: (s) => `\x1b[33m${s}\x1b[0m`,
  b: (s) => `\x1b[1m${s}\x1b[0m`,
  d: (s) => `\x1b[2m${s}\x1b[0m`,
};
const ok = (m) => console.log(`${c.g('✔')} ${m}`);
const warn = (m) => console.log(`${c.y('▲')} ${m}`);
const fail = (m) => console.log(`${c.r('✖')} ${m}`);
const run = (cmd) => execSync(cmd, { cwd: root, stdio: 'inherit' });

function doctor() {
  let errors = 0;
  const [major] = process.versions.node.split('.').map(Number);
  major >= 20 ? ok(`Node ${process.versions.node}`) : (fail(`Node ${process.versions.node} — need >= 20`), errors++);

  const required = [
    'package.json', 'index.html', 'vite.config.ts', 'tsconfig.json', 'src/App.tsx', 'src/main.tsx',
    'README.md', 'TASKS.md', 'AGENTS.md', 'SKILLS.md', 'CHANGELOG.md', 'CONTRIBUTING.md',
    'docs/ARCHITECTURE.md', 'docs/DESIGN_SYSTEM.md', '.github/workflows/ci.yml', '.github/workflows/deploy.yml',
    'public/brand/gs-logo.svg',
  ];
  for (const f of required) existsSync(resolve(root, f)) ? ok(f) : (fail(`missing ${f}`), errors++);

  if (existsSync(resolve(root, '.env'))) {
    const env = readFileSync(resolve(root, '.env'), 'utf8');
    /VITE_PAYPAL_CLIENT_ID=\S+/.test(env) ? ok('VITE_PAYPAL_CLIENT_ID set') : warn('VITE_PAYPAL_CLIENT_ID empty — PayPal uses the sandbox "test" client');
  } else {
    warn('.env not found — PayPal uses the sandbox "test" client (run: node scripts/gs.mjs env)');
  }

  if (errors) {
    fail(`${errors} problem(s) found`);
    process.exit(1);
  }
  ok(c.b('Repo looks healthy'));
}

function size() {
  const file = resolve(root, 'dist/index.html');
  if (!existsSync(file)) {
    fail('dist/index.html not found — run the build first');
    process.exit(1);
  }
  const raw = statSync(file).size;
  const gz = gzipSync(readFileSync(file)).length;
  const kb = (n) => `${(n / 1024).toFixed(1)} kB`;
  ok(`dist/index.html  ${c.b(kb(raw))} raw · ${c.b(kb(gz))} gzip`);
  if (gz > 600 * 1024) warn('gzip size above 600 kB budget');
}

function tasks() {
  const md = readFileSync(resolve(root, 'TASKS.md'), 'utf8');
  const open = md.split('\n').filter((l) => /^\s*- \[ \]/.test(l));
  console.log(c.b(`${open.length} open task(s)\n`));
  open.forEach((l) => console.log(l.replace('- [ ]', c.y('○'))));
}

const commands = {
  doctor,
  size,
  tasks,
  test: () => run('npx vitest run'),
  build: () => {
    run('npx tsc --noEmit');
    run('npm run build');
  },
  dev: () => spawn('npx', ['vite'], { cwd: root, stdio: 'inherit' }),
  preview: () => spawn('npx', ['vite', 'preview'], { cwd: root, stdio: 'inherit' }),
  clean: () => {
    rmSync(resolve(root, 'dist'), { recursive: true, force: true });
    ok('Removed dist/');
  },
  env: () => {
    const target = resolve(root, '.env');
    if (existsSync(target)) return warn('.env already exists');
    copyFileSync(resolve(root, '.env.example'), target);
    ok('Created .env from .env.example');
  },
  pipeline: () => {
    console.log(c.b('\n▶ doctor'));
    doctor();
    console.log(c.b('\n▶ typecheck'));
    run('npx tsc --noEmit');
    console.log(c.b('\n▶ test'));
    run('npx vitest run');
    console.log(c.b('\n▶ build'));
    run('npm run build');
    console.log(c.b('\n▶ size'));
    size();
    ok(c.b('Pipeline passed'));
  },
  help: () => {
    const src = readFileSync(fileURLToPath(import.meta.url), 'utf8');
    console.log(src.split('*/')[0].replace(/^#!.*\n\/\*\*?/, '').replace(/^ \* ?/gm, ''));
  },
};

const cmd = process.argv[2] ?? 'help';
if (!commands[cmd]) {
  fail(`Unknown command "${cmd}"`);
  commands.help();
  process.exit(1);
}
commands[cmd]();
