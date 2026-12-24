import { describe, expect, it } from 'vitest';
import { buildAppsPrompt, PHONE_APPS_PROMPT_KEY, PHONE_APPS_PROMPT_DEPTH } from '../src/app/app-prompt';

describe('phone apps prompt', () => {
  it('uses a separate key so the existing message prompt keeps its budget', () => {
    expect(PHONE_APPS_PROMPT_KEY).toBe('smallphone_apps');
    expect(PHONE_APPS_PROMPT_KEY).not.toBe('smallphone');
    expect(PHONE_APPS_PROMPT_DEPTH).toBeGreaterThan(4);
  });

  it('documents every migrated content type and its core field names', () => {
    const prompt = buildAppsPrompt();
    for (const type of ['forum', 'dynamic', 'dynamicHome', 'liveList', 'live', 'calendar', 'diary', 'email', 'browser', 'map', 'plot_characters', 'call', 'music']) {
      expect(prompt).toContain(type);
    }
    for (const field of ['pinned', 'comments', 'posts', 'rooms', 'events', 'emails', 'results', 'locations', 'characters', 'calls', 'songs']) {
      expect(prompt).toContain(field);
    }
  });

  it('teaches the parser tag, JSON object requirement and no-duplicate rules', () => {
    const prompt = buildAppsPrompt();
    expect(prompt).toContain('<phone_module type="类型"');
    expect(prompt).toContain('JSON 对象');
    expect(prompt).toContain('没有新内容就不写');
    expect(prompt).toContain('不要复述');
    expect(prompt).toMatch(/不要使用.*JSON|合法 JSON/);
  });

  it('stays compact enough for routine prompt injection', () => {
    const prompt = buildAppsPrompt();
    expect(prompt.length).toBeGreaterThan(600);
    expect(prompt.length).toBeLessThan(3000);
  });
});
