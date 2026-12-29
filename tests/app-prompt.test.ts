import { describe, expect, it } from 'vitest';
import { buildAppsPrompt, PHONE_APPS_PROMPT_KEY, PHONE_APPS_PROMPT_DEPTH } from '../src/app/app-prompt';

describe('phone apps prompt', () => {
  it('V0.2：注入 key 已退役（仅保留常量兼容）；世界书条目是唯一注入点', () => {
    expect(PHONE_APPS_PROMPT_KEY).toBe('smallphone_apps');
    expect(PHONE_APPS_PROMPT_KEY).not.toBe('smallphone');
    expect(PHONE_APPS_PROMPT_DEPTH).toBeGreaterThan(4);
  });

  it('documents every migrated content type as phone_* tags and core field names', () => {
    const prompt = buildAppsPrompt();
    for (const tag of ['phone_forum', 'phone_forum_post', 'phone_forum_comment', 'phone_dynamic', 'phone_dynamic_home', 'phone_dynamic_reply', 'phone_live_list', 'phone_live', 'phone_calendar', 'phone_diary', 'phone_email', 'phone_browser', 'phone_map', 'phone_plot_characters', 'phone_call', 'phone_music', 'phone_listen_together']) {
      expect(prompt).toContain(`<${tag}>`);
    }
    for (const field of ['pinned', 'comments', 'posts', 'rooms', 'events', 'emails', 'results', 'locations', 'characters', 'calls', 'songs']) {
      expect(prompt).toContain(field);
    }
  });

  it('teaches the V0.2 tag protocol, JSON object requirement and no-duplicate rules', () => {
    const prompt = buildAppsPrompt();
    expect(prompt).toContain('<phone_模块名>');
    expect(prompt).toContain('标签名表达类型');
    expect(prompt).toContain('不写 type 属性');
    expect(prompt).toContain('JSON 对象');
    expect(prompt).toContain('没有新内容就不写');
    expect(prompt).toContain('不复述已有内容');
    expect(prompt).toContain('合法 JSON');
    // 旧标签不再出现在说明里（§6 停止生成）。
    expect(prompt).not.toContain('<phone_module');
  });

  it('stays compact enough for routine prompt injection', () => {
    const prompt = buildAppsPrompt();
    expect(prompt.length).toBeGreaterThan(600);
    expect(prompt.length).toBeLessThan(3000);
  });
});
