// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '..', 'src', 'modules');

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    return /\.(ts|vue)$/.test(entry.name) ? [full] : [];
  });
}

describe('module boundaries', () => {
  it('modules never deep-import another module internals', () => {
    const violations: string[] = [];
    const moduleDirs = fs.readdirSync(root, { withFileTypes: true }).filter(e => e.isDirectory());

    for (const moduleDir of moduleDirs) {
      const owner = moduleDir.name;
      for (const file of sourceFiles(path.join(root, owner))) {
        const text = fs.readFileSync(file, 'utf8');
        for (const match of text.matchAll(/\bfrom\s+['"]([^'"]+)['"]/g)) {
          const spec = match[1]!;
          if (!spec.startsWith('.')) continue;
          const target = path.resolve(path.dirname(file), spec);
          const rel = path.relative(root, target).split(path.sep).join('/');
          if (rel.startsWith(`${owner}/`)) continue;
          // Modules may import only shared types and the registry's public
          // data; files outside src/modules are shared infrastructure.
          if (rel === 'types' || rel === 'types.ts' || rel === 'registry' || rel === 'registry.ts') continue;
          // Deliberately public module entry (index.ts named exports): the
          // message-manager page deletes records through messages' published
          // deleteStoredMessage API instead of deep-importing its internals.
          if (rel === 'messages') continue;
          if (rel.startsWith('..')) continue;
          violations.push(`${path.relative(root, file)} -> ${spec}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it('every module keeps its own folder', () => {
    const expected = [
      'messages', 'forum', 'dynamic', 'map', 'music', 'live', 'camera', 'calendar',
      'diary', 'utility', 'message-manager', 'prompts', 'phone', 'email', 'browser', 'settings',
    ];
    for (const id of expected) {
      expect(fs.existsSync(path.join(root, id, 'index.ts')), `${id}/index.ts`).toBe(true);
    }
  });
});
