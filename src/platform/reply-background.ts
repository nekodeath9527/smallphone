import { getContext } from './tavern';
import { parseEntryTag, readWorldbook, replyBookNames } from './worldbook';
import { loadOtherSettings } from '../modules/settings/preset-config';

function filterHistory(text: string, rules: unknown[]): string {
  for (const rule of rules) {
    const r = rule as Record<string, unknown>;
    if (!r?.enabled || typeof r.startTag !== 'string' || !r.startTag) continue;
    const index = text.indexOf(r.startTag);
    if (r.mode === 'remove_before' && index >= 0) text = text.slice(index + r.startTag.length);
    if (r.mode === 'remove_after' && index >= 0) text = text.slice(0, index);
    if ((r.mode === 'remove' || r.mode === 'keep_inside') && typeof r.endTag === 'string' && r.endTag) {
      const escape = (s: string) => s.replace(/[.*+?^\x24{}()|[\]\\]/g, '\\$&');
      const pair = new RegExp(escape(r.startTag) + '([\\s\\S]*?)' + escape(r.endTag), 'g');
      text = r.mode === 'remove' ? text.replace(pair, '') : [...text.matchAll(pair)].map(m => m[1]).join('\n\n');
    }
  }
  return text.trim();
}

type Scan = (history: string[], budget: number, dryRun: boolean) => Promise<Record<string, any>>;

export async function readReplyBackground(phone: string[], page = '', targets: string[] = []): Promise<string> {
  let ctx;
  try { ctx = getContext(); } catch { return ''; }
  const { historyConfig: config } = loadOtherSettings();
  const history = (Array.isArray(ctx.chat) ? ctx.chat : [])
    .filter(m => m && typeof m.mes === 'string' && (config.includeSystem || !m.is_system) && (config.includeUser || !m.is_user))
    .slice(-config.maxMessages).flatMap(m => {
      const body = filterHistory(m.mes, config.tagFilters);
      return body ? [[m.name, body].filter(Boolean).join('：')] : [];
    });
  const story = history.length ? '酒馆最近剧情（按时间先后）\n' + history.join('\n') : '';
  const host = ctx as { getWorldInfoPrompt?: Scan; loadWorldInfo?: unknown; maxContext?: number };
  if (!host.getWorldInfoPrompt && !host.loadWorldInfo) return story;
  const scan = [...history, ...phone].reverse();
  const lore = new Set<string>();
  const after: string[] = [];
  let scanned = false;
  try {
    const path = '/scripts/world-info.js';
    const native: Scan = host.getWorldInfoPrompt ?? (await import(/* @vite-ignore */ path)).getWorldInfoPrompt;
    const info = await native(scan, Number(host.maxContext) || 8192, true);
    const extra = [...(info.worldInfoDepth ?? []), ...(info.worldInfoExamples ?? []),
      ...(info.anBefore ?? []), ...(info.anAfter ?? [])];
    for (const value of [info.worldInfoString || [info.worldInfoBefore, info.worldInfoAfter],
      ...extra.map(e => typeof e === 'string' ? e : e?.entries ?? e?.content)].flat()) {
      if (typeof value === 'string' && value.trim()) lore.add(value.trim());
    }
    scanned = true;
  } catch { /* 旧版酒馆回退到角色书常驻和关键词匹配。 */ }
  if (host.loadWorldInfo) {
    const text = scan.join('\n').toLowerCase();
    const nativeText = [...lore].join('\n');
    for (const name of await replyBookNames()) {
      const book = await readWorldbook(name);
      if (!book.ok && !scanned) throw new Error(book.error || '世界书读取失败');
      for (const e of book.entries.sort((a,b) => b.order - a.order)) {
        const content = e.content.trim();
        if (!content || nativeText.includes(content)) continue;
        const tag = parseEntryTag(e.name);
        // 旧脚本的专用标签独立于酒馆常规启用状态。
        if (tag && page) {
          if (tag.type === 'page' && tag.pageName !== page) continue;
          if (tag.type === 'character' && !tag.characterNames.some(n => targets.includes(n))) continue;
          if (tag.type === 'after') after.push(content);
          else lore.add(content);
        } else if (!scanned && e.enabled && (e.strategyType === 'constant' ||
          e.keys.some(k => k.trim() && text.includes(k.toLowerCase())))) lore.add(content);
      }
    }
  }
  return [lore.size && '酒馆世界书（背景资料）\n' + [...lore].join('\n'), story, ...after].filter(Boolean).join('\n\n');
}
