/**
 * 小手机 2 · V0.2 提示词隐藏（§3）
 *
 * 插件在内部管线把全部 `<phone_*>…</phone_*>` 块从**发给 AI 的提示词文本**里剥掉
 * （AI 看不到历史手机块；世界书条目成为 AI 了解手机状态的唯一来源，见 §4）。
 *
 * - 不依赖酒馆正则设置：插件自己订阅酒馆提示词组装事件；
 * - 只影响发给 AI 的提示词文本；正文显示（DOM 渲染卡片）完全不受影响；
 * - 剥离规则：按 `phone_` 前缀通配，整块移除（含未知标签）；其它内容一个字不动；
 * - 用户楼层的预发送展开文本是纯文本、不含标签，不会被隐藏；
 * - 排在所有酒馆正则之后：挂 `GENERATE_AFTER_COMBINE_PROMPTS`（文本补全）
 *   与 `CHAT_COMPLETION_PROMPT_READY`（聊天补全）——两个事件都在酒馆正则处理之后触发
 *   （已在 SillyTavern 1.18 源码核对：script.js 5184 / openai.js 1610）。
 */
import { stripPhoneBlocks } from '../modules/messages/core/phone-protocol';
import { getContext, onTavernEvent, type TavernUnsubscribe } from '../platform/tavern';

/** 统计信息（测试/诊断用）。 */
export interface StripperStats {
  /** 已剥离的文本补全提示词次数。 */
  textStrips: number;
  /** 已剥离的聊天补全提示词次数。 */
  chatStrips: number;
  /** 实际剥掉过块的次数（文本里确实有 phone_ 块）。 */
  strippedWithBlocks: number;
}

const stats: StripperStats = { textStrips: 0, chatStrips: 0, strippedWithBlocks: 0 };

/** 只读统计（测试用）。 */
export function getStripperStats(): StripperStats {
  return { ...stats };
}

/** 重置统计（测试用）。 */
export function resetStripperStats(): void {
  stats.textStrips = 0;
  stats.chatStrips = 0;
  stats.strippedWithBlocks = 0;
}

interface TextPromptEventData {
  prompt: string;
  dryRun?: boolean;
}

interface ChatPromptEventData {
  chat: Array<{ role?: string; content?: unknown; [key: string]: unknown }>;
  dryRun?: boolean;
}

/** 文本补全：eventData.prompt 原地替换（酒馆读取的是同一个对象）。 */
function handleTextPrompt(eventData: TextPromptEventData): void {
  stats.textStrips += 1;
  if (typeof eventData?.prompt !== 'string' || eventData.prompt === '') return;
  if (!eventData.prompt.includes('<phone_')) return;
  const stripped = stripPhoneBlocks(eventData.prompt);
  if (stripped !== eventData.prompt) {
    eventData.prompt = stripped;
    stats.strippedWithBlocks += 1;
  }
}

/** 一条聊天消息里的文本内容（string 或 {type:'text', text} 数组）。 */
function stripMessageContent(content: unknown): unknown {
  if (typeof content === 'string') return stripPhoneBlocks(content);
  if (Array.isArray(content)) {
    return content.map(part => {
      if (part && typeof part === 'object' && !Array.isArray(part)) {
        const record = part as Record<string, unknown>;
        if (record.type === 'text' && typeof record.text === 'string') {
          return { ...record, text: stripPhoneBlocks(record.text) };
        }
        return part;
      }
      return part;
    });
  }
  return content;
}

/** 聊天补全：eventData.chat 的每条消息内容原地去块（酒馆读取的是同一个数组对象）。 */
function handleChatPrompt(eventData: ChatPromptEventData): void {
  stats.chatStrips += 1;
  const chat = eventData?.chat;
  if (!Array.isArray(chat)) return;
  let touched = false;
  const next = chat.map(message => {
    if (!message || typeof message !== 'object') return message;
    const content = message.content;
    if (typeof content !== 'string' || !content.includes('<phone_')) {
      if (Array.isArray(content) && content.some(part => {
        return part && typeof part === 'object' && (part as Record<string, unknown>).type === 'text'
          && typeof (part as Record<string, unknown>).text === 'string'
          && ((part as Record<string, unknown>).text as string).includes('<phone_');
      })) {
        const strippedContent = stripMessageContent(content) as unknown;
        touched = touched || strippedContent !== content;
        return { ...message, content: strippedContent };
      }
      return message;
    }
    const strippedContent = stripMessageContent(content) as unknown;
    if (strippedContent !== content) touched = true;
    return { ...message, content: strippedContent };
  });
  if (touched) {
    // 原地写回：emit 后酒馆继续读 eventData.chat。
    eventData.chat.length = 0;
    for (const message of next) eventData.chat.push(message);
    stats.strippedWithBlocks += 1;
  }
}

let unsubs: TavernUnsubscribe[] = [];

/**
 * 安装提示词隐藏（订阅两个提示词组装事件）。幂等；返回卸载函数。
 * 酒馆事件源不可用时静默跳过（warn 一次）。
 */
export function installPhoneBlockStripper(): () => void {
  teardownPhoneBlockStripper();
  try {
    unsubs.push(onTavernEvent('GENERATE_AFTER_COMBINE_PROMPTS', (...args: unknown[]) => {
      const eventData = args[0] as TextPromptEventData | undefined;
      if (eventData && typeof eventData === 'object') {
        try {
          handleTextPrompt(eventData);
        } catch (error) {
          console.warn('[小手机] 剥离文本补全提示词失败：', error);
        }
      }
    }));
  } catch (error) {
    console.warn('[小手机] 无法订阅 GENERATE_AFTER_COMBINE_PROMPTS：', error);
  }
  try {
    unsubs.push(onTavernEvent('CHAT_COMPLETION_PROMPT_READY', (...args: unknown[]) => {
      const eventData = args[0] as ChatPromptEventData | undefined;
      if (eventData && typeof eventData === 'object') {
        try {
          handleChatPrompt(eventData);
        } catch (error) {
          console.warn('[小手机] 剥离聊天补全提示词失败：', error);
        }
      }
    }));
  } catch (error) {
    console.warn('[小手机] 无法订阅 CHAT_COMPLETION_PROMPT_READY：', error);
  }
  return teardownPhoneBlockStripper;
}

/** 取消提示词隐藏（幂等）。 */
export function teardownPhoneBlockStripper(): void {
  for (const off of unsubs.splice(0)) {
    try {
      off();
    } catch {
      // ignore
    }
  }
}

// 供测试：直接调用处理器。
export const __test = { handleTextPrompt, handleChatPrompt };
