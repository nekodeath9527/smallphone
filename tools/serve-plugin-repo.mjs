#!/usr/bin/env node
/**
 * Tiny read-only Git HTTP server for the built 小手机 extension.
 *
 * It exposes one bare repository through `git http-backend`, so SillyTavern's
 * native "Install extension from URL" action can clone/update it.
 *
 * Example:
 *   node tools/serve-plugin-repo.mjs --port 11551
 *   clone URL: http://127.0.0.1:11551/smallphone.git
 */
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const project = path.resolve(here, '..');
const defaultRepoRoot = path.resolve(project, '../../交付文件夹/V0.1-重构首版/发布仓库');

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const port = Number(arg('port', process.env.SMALLPHONE_REPO_PORT || '11551'));
const host = arg('host', '0.0.0.0');
const repoRoot = path.resolve(arg('repo-root', defaultRepoRoot));
const route = arg('route', '/smallphone.git');
const gitPath = arg('git', 'git');

if (!fs.existsSync(repoRoot)) {
  console.error(`[smallphone-repo] repository root not found: ${repoRoot}`);
  console.error('[smallphone-repo] run `node tools/build-delivery.mjs` first.');
  process.exit(2);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', c => chunks.push(Buffer.from(c)));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function runGitBackend(req, body) {
  return new Promise((resolve, reject) => {
    const url = new URL(req.url || '/', 'http://localhost');
    const env = {
      ...process.env,
      GIT_PROJECT_ROOT: repoRoot,
      GIT_HTTP_EXPORT_ALL: '1',
      PATH_INFO: decodeURIComponent(url.pathname),
      QUERY_STRING: url.searchParams.toString(),
      REQUEST_METHOD: req.method || 'GET',
      CONTENT_TYPE: req.headers['content-type'] || '',
      CONTENT_LENGTH: String(body.length),
      REMOTE_ADDR: req.socket.remoteAddress || '127.0.0.1',
      REMOTE_USER: '',
    };
    const child = spawn(gitPath, ['http-backend'], {
      env,
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
    });
    const out = [];
    const err = [];
    child.stdout.on('data', chunk => out.push(Buffer.from(chunk)));
    child.stderr.on('data', chunk => err.push(Buffer.from(chunk)));
    child.on('error', reject);
    child.on('close', code => {
      if (code !== 0 && out.length === 0) {
        reject(new Error(`git http-backend exited ${code}: ${Buffer.concat(err).toString('utf8')}`));
        return;
      }
      resolve({ raw: Buffer.concat(out), stderr: Buffer.concat(err).toString('utf8') });
    });
    child.stdin.end(body);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://localhost');

    if (url.pathname === '/health') {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true, name: 'smallphone-repo', repoRoot, route }));
      return;
    }

    if (!['GET', 'HEAD', 'POST'].includes(req.method || '')) {
      res.writeHead(405, { allow: 'GET, HEAD, POST' });
      res.end('Method Not Allowed');
      return;
    }
    if (!url.pathname.startsWith(route)) {
      // A tiny landing page makes the tunnel URL writable in a browser while
      // keeping the actual Git endpoint at <url>/smallphone.git.
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(
        '<!doctype html><meta charset="utf-8"><title>小手机 插件仓库</title>' +
          '<h2>小手机 · 酒馆原生扩展发布口</h2>' +
          `<p>在酒馆的扩展安装地址中填写：<code>${route}</code>（完整地址加在本页地址后面）。</p>` +
          '<p>这是只读插件发布服务，不包含任何角色卡或聊天数据。</p>',
      );
      return;
    }

    const body = await readBody(req);
    const { raw, stderr } = await runGitBackend(req, body);
    if (stderr.trim()) console.error(`[smallphone-repo] git: ${stderr.trim().slice(0, 500)}`);
    const sep = raw.indexOf(Buffer.from('\r\n\r\n')) >= 0 ? raw.indexOf(Buffer.from('\r\n\r\n')) : raw.indexOf(Buffer.from('\n\n'));
    if (sep < 0) throw new Error('git http-backend returned malformed headers');
    const headerText = raw.subarray(0, sep).toString('utf8');
    let bodyBytes = raw.subarray(sep + (raw[sep] === 13 ? 4 : 2));
    let status = 200;
    const headers = {};
    for (const line of headerText.split(/\r?\n/)) {
      const i = line.indexOf(':');
      if (i < 0) continue;
      const key = line.slice(0, i).trim().toLowerCase();
      const value = line.slice(i + 1).trim();
      if (key === 'status') status = Number.parseInt(value, 10) || 200;
      else headers[key] = value;
    }
    res.writeHead(status, headers);
    if (req.method === 'HEAD') res.end();
    else res.end(bodyBytes);
  } catch (error) {
    console.error('[smallphone-repo]', error);
    if (!res.headersSent) res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
    res.end(String(error instanceof Error ? error.stack : error));
  }
});

server.listen(port, host, () => {
  console.log(`[smallphone-repo] listening http://${host}:${port}`);
  console.log(`[smallphone-repo] repo root: ${repoRoot}`);
  console.log(`[smallphone-repo] clone URL: http://127.0.0.1:${port}${route}`);
});

function shutdown() {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1000).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
