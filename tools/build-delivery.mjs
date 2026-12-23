#!/usr/bin/env node
/**
 * Build the Vite bundle, stage the ready-to-install extension, and update the
 * local Git repository that is served on the tunnel for SillyTavern installs.
 *
 * Run after `npm run build` (or use --build):
 *   node tools/build-delivery.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const project = path.resolve(here, '..');
const delivery = path.resolve(project, '../../交付文件夹/V0.1-重构首版');
const pluginDir = path.join(delivery, '小手机插件');
const sourceDir = path.join(delivery, '发布仓库源');
const bareDir = path.join(delivery, '发布仓库', 'smallphone.git');

function run(args, options = {}) {
  return execFileSync(args[0], args.slice(1), {
    stdio: options.capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
    cwd: options.cwd || project,
    encoding: 'utf8',
    windowsHide: true,
  });
}

// Node 22.21's fs.cpSync crashed natively on this Windows machine when the
// destination path contained Chinese characters. A small explicit recursive
// copy keeps the release script reliable.
function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name);
    const dst = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(src, dst);
    else fs.copyFileSync(src, dst);
  }
}

const manifest = JSON.parse(fs.readFileSync(path.join(project, 'manifest.json'), 'utf8'));
const releaseVersion = String(manifest.version || '0.0.0');

fs.mkdirSync(delivery, { recursive: true });
fs.rmSync(pluginDir, { recursive: true, force: true });
fs.mkdirSync(pluginDir, { recursive: true });
fs.copyFileSync(path.join(project, 'manifest.json'), path.join(pluginDir, 'manifest.json'));
copyDir(path.join(project, 'dist'), path.join(pluginDir, 'dist'));
fs.copyFileSync(path.join(project, 'README.md'), path.join(pluginDir, 'README.md'));

fs.mkdirSync(sourceDir, { recursive: true });
for (const name of ['manifest.json', 'README.md']) {
  fs.copyFileSync(path.join(project, name), path.join(sourceDir, name));
}
copyDir(path.join(project, 'dist'), path.join(sourceDir, 'dist'));

if (!fs.existsSync(path.join(sourceDir, '.git'))) {
  run(['git', 'init', '-b', 'main'], { cwd: sourceDir });
}
run(['git', 'config', 'user.email', 'smallphone@local.invalid'], { cwd: sourceDir });
run(['git', 'config', 'user.name', 'SmallPhone Release'], { cwd: sourceDir });
run(['git', 'add', '-A'], { cwd: sourceDir });
const status = run(['git', 'status', '--porcelain'], { cwd: sourceDir, capture: true }).trim();
if (status) {
  run(['git', 'commit', '-m', `Release smallphone ${releaseVersion}`], { cwd: sourceDir });
} else {
  console.log('Release files unchanged; reusing the current release commit.');
}

fs.mkdirSync(path.dirname(bareDir), { recursive: true });
if (!fs.existsSync(bareDir)) {
  run(['git', 'init', '--bare', '-b', 'main', bareDir]);
}
// Push rather than cloning a fresh bare repo on every build: Tavern's update
// button runs `git pull`, so updates must share history with the initial clone.
run(['git', 'push', bareDir, 'main:main'], { cwd: sourceDir });
run(['git', 'symbolic-ref', 'HEAD', 'refs/heads/main'], { cwd: bareDir });

console.log('Built ready-to-install plugin:');
console.log('  plugin:', pluginDir);
console.log('  git worktree:', sourceDir);
console.log('  bare repository:', bareDir);
console.log('Clone after serving:', 'http://127.0.0.1:11551/smallphone.git');
