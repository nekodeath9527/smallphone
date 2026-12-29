/**
 * 小手机 · SillyTavern 最小适配层
 *
 * 这里只封装原生 SillyTavern 提供的 `SillyTavern.getContext()` 能力：
 * - 当前角色（context.characterId -> context.characters[id]）
 * - 事件源 / 事件名表（eventSource / eventTypes）
 * - 请求头（context.getRequestHeaders）
 * - 角色卡扩展字段持久化（POST /api/characters/merge-attributes）
 *
 * 不依赖 JS-Slash-Runner / TavernHelper，也不从 UI 直接访问全局变量。
 * 所有对外函数都在调用时重新读取 live context，方便酒馆重新初始化。
 *
 * 源码核对（SillyTavern 1.18）：
 * - `public/script.js`：`globalThis.SillyTavern = { libs, getContext }`
 * - `public/scripts/st-context.js`：getContext() 暴露 characters / characterId /
 *   eventSource / eventTypes / getRequestHeaders 等
 * - `public/scripts/events.js`：`event_types.CHAT_CHANGED === 'chat_id_changed'`
 * - `src/endpoints/characters.js` `/merge-attributes` 单条模式：body 带 `avatar`
 *   字符串时，服务端把 `request.body` 深合并进角色卡（`data.extensions.smallphone`
 *   是 `data` 的子路径），成功返回 200。
 */

/** 已核对的事件 key -> 酒馆原始事件名（当 eventTypes 缺失时作为兜底）。 */
export const TAVERN_EVENT_NAMES = {
  CHAT_CHANGED: 'chat_id_changed',
  MESSAGE_DELETED: 'message_deleted',
  CHARACTER_EDITED: 'character_edited',
  CHARACTER_DELETED: 'characterDeleted',
  CHARACTER_RENAMED: 'character_renamed',
} as const;

/** 酒馆角色对象的最小结构；保留索引签名以兼容酒馆自己的额外字段。 */
export interface TavernCharacterData {
  extensions?: Record<string, any>;
  [key: string]: any;
}

export interface TavernCharacter {
  /** 角色卡 PNG 文件名（如 `沐浴露.png`），必须用它而不是 `character.name + '.png'`。 */
  avatar: string;
  name?: string;
  data?: TavernCharacterData;
  [key: string]: any;
}

/** 酒馆 EventEmitter（public/lib/eventemitter.js）只保证 on / removeListener。 */
export interface TavernEventSource {
  on(event: string, listener: (...args: any[]) => void): unknown;
  removeListener?(event: string, listener: (...args: any[]) => void): unknown;
  off?(event: string, listener: (...args: any[]) => void): unknown;
  [key: string]: any;
}

/** 酒馆 getContext() 返回值里本插件会用到的部分。 */
export interface TavernContext {
  characters?: TavernCharacter[];
  /** 当前角色在 characters 数组中的下标（酒馆里 this_chid 可能是 number 或数字字符串）。 */
  characterId?: number | string | null;
  /** 当前聊天文件名（SillyTavern 1.18 的 context.chatId / getCurrentChatId()）。 */
  chatId?: string | null;
  getCurrentChatId?: () => string | null | undefined;
  /** 当前聊天文件头里的 chat_metadata（可读写；保存经 saveMetadata/saveChat）。 */
  chatMetadata?: Record<string, any>;
  updateChatMetadata?: (newValues: Record<string, any>, reset?: boolean) => void;
  saveMetadata?: () => Promise<unknown> | unknown;
  saveChat?: () => Promise<unknown> | unknown;
  eventSource?: TavernEventSource;
  eventTypes?: Record<string, string>;
  getRequestHeaders?: () => Record<string, string>;
  [key: string]: any;
}

export type TavernEventListener = (...args: any[]) => void;
export type TavernUnsubscribe = () => void;

/** 适配层统一错误类型；message 面向用户/日志可读。 */
export class TavernAdapterError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'TavernAdapterError';
  }
}

function getTavernGlobal(): any {
  return (globalThis as any).SillyTavern;
}

function describeError(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  const text = String(error ?? '');
  return text || '未知错误';
}

/** 酒馆上下文是否已经可用（只做检查，不抛错）。 */
export function isTavernAvailable(): boolean {
  try {
    return typeof getTavernGlobal()?.getContext === 'function';
  } catch {
    return false;
  }
}

/**
 * 返回 `SillyTavern.getContext()` 的实时结果（不做缓存）。
 * 酒馆尚未就绪时抛出可读的 TavernAdapterError。
 */
export function getContext(): TavernContext {
  const sillyTavern = getTavernGlobal();
  if (!sillyTavern || typeof sillyTavern.getContext !== 'function') {
    throw new TavernAdapterError(
      '无法连接酒馆：SillyTavern.getContext 不可用（插件可能尚未在酒馆中初始化）。',
    );
  }

  let context: unknown;
  try {
    context = sillyTavern.getContext();
  } catch (error) {
    throw new TavernAdapterError('无法连接酒馆：调用 SillyTavern.getContext() 失败。', {
      cause: error,
    });
  }

  if (!context || typeof context !== 'object') {
    throw new TavernAdapterError('无法连接酒馆：SillyTavern.getContext() 没有返回有效上下文。');
  }
  return context as TavernContext;
}

/**
 * 按当前 `characterId` 读取 `characters` 数组里的角色对象（live 引用，不是副本）。
 * 没有打开角色 / 正在群聊 / 酒馆不可用时返回 null。
 */
export function getActiveCharacter(): TavernCharacter | null {
  let context: TavernContext;
  try {
    context = getContext();
  } catch {
    return null;
  }

  const characters = context.characters;
  if (!Array.isArray(characters) || characters.length === 0) return null;

  const rawId = context.characterId;
  if (rawId === undefined || rawId === null || rawId === '') return null;

  const index = typeof rawId === 'number' ? rawId : Number(rawId);
  if (Number.isInteger(index) && index >= 0 && index < characters.length) {
    return characters[index] ?? null;
  }

  // 兼容少数上下文把 characterId 传成 avatar / 角色 id 字符串的情况（不是数组下标时才走这里）。
  if (typeof rawId === 'string') {
    const byAvatarOrId = characters.find(
      character =>
        !!character &&
        typeof character === 'object' &&
        (character.avatar === rawId || character.id === rawId),
    );
    if (byAvatarOrId) return byAvatarOrId;
  }

  return null;
}

/**
 * 当前聊天的 chatId（酒馆聊天文件名，不含 `.jsonl`）。
 * 群聊同样有 chatId；没有打开聊天/酒馆不可用时返回空字符串。
 */
export function getActiveChatId(): string {
  try {
    const context = getContext();
    if (typeof context.chatId === 'string' && context.chatId) return context.chatId;
    if (typeof context.getCurrentChatId === 'function') {
      const value = context.getCurrentChatId();
      if (typeof value === 'string' && value) return value;
    }
  } catch {
    // 酒馆尚未就绪（或单元测试没有 mock chatId）：视为没有聊天 id。
  }
  return '';
}

/**
 * 返回酒馆事件名表（key -> 原始事件名），已合并本适配层的兜底常量。
 * 返回的是副本，修改不会影响酒馆。
 * 酒馆不可用时仍会返回 TAVERN_EVENT_NAMES，便于调用方使用事件 key。
 */
export function getTavernEvents(): Record<string, string> {
  let contextTypes: unknown;
  try {
    contextTypes = getContext().eventTypes;
  } catch {
    contextTypes = undefined;
  }

  const globalTypes = (globalThis as any).event_types;
  const merged: Record<string, string> = { ...TAVERN_EVENT_NAMES };
  if (globalTypes && typeof globalTypes === 'object') {
    for (const [key, value] of Object.entries(globalTypes as Record<string, unknown>)) {
      if (typeof value === 'string') merged[key] = value;
    }
  }
  if (contextTypes && typeof contextTypes === 'object') {
    for (const [key, value] of Object.entries(contextTypes as Record<string, unknown>)) {
      if (typeof value === 'string') merged[key] = value;
    }
  }
  return merged;
}

/** 返回酒馆事件源（优先 context.eventSource，其次全局 eventSource）。 */
export function getTavernEventSource(): TavernEventSource {
  let contextSource: unknown;
  try {
    contextSource = getContext().eventSource;
  } catch {
    contextSource = undefined;
  }
  if (contextSource && typeof (contextSource as TavernEventSource).on === 'function') {
    return contextSource as TavernEventSource;
  }

  const globalSource = (globalThis as any).eventSource;
  if (globalSource && typeof globalSource.on === 'function') {
    return globalSource as TavernEventSource;
  }

  throw new TavernAdapterError('无法订阅酒馆事件：eventSource 不可用。');
}

/** 同时支持事件 key（如 CHAT_CHANGED）和酒馆原始事件名（如 chat_id_changed）。 */
function resolveEventName(name: string): string {
  const types = getTavernEvents();
  if (typeof types[name] === 'string' && types[name]) return types[name];
  return name;
}

/**
 * 订阅酒馆事件，返回幂等的取消函数。
 * `name` 可以是事件 key（`CHAT_CHANGED`）或原始事件名（`chat_id_changed`）。
 * 酒馆事件源不可用时抛出 TavernAdapterError。
 */
export function onTavernEvent(name: string, listener: TavernEventListener): TavernUnsubscribe {
  if (typeof listener !== 'function') {
    throw new TavernAdapterError('订阅酒馆事件失败：回调必须是函数。');
  }
  if (!name) {
    throw new TavernAdapterError('订阅酒馆事件失败：事件名不能为空。');
  }

  const eventName = resolveEventName(name);
  const source = getTavernEventSource();
  source.on(eventName, listener);

  let disposed = false;
  return () => {
    if (disposed) return;
    disposed = true;
    try {
      if (typeof source.removeListener === 'function') {
        source.removeListener(eventName, listener);
      } else if (typeof source.off === 'function') {
        source.off(eventName, listener);
      }
    } catch (error) {
      // 取消订阅不应把卸载流程弄崩；酒馆重新加载后旧监听自然失效。
      console.warn(`[smallphone] 取消酒馆事件订阅失败：${eventName}`, error);
    }
  };
}

/** 从页面里尽量兜底找 CSRF token（正常路径不会走到这里）。 */
function readDomCsrfToken(): string {
  try {
    if (typeof document === 'undefined') return '';
    const input = document.querySelector('#csrf_token') as HTMLInputElement | null;
    if (input && typeof input.value === 'string' && input.value) return input.value;
    const meta = document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement | null;
    if (meta && typeof meta.content === 'string' && meta.content) return meta.content;
  } catch {
    // 忽略 DOM 不可用/结构变化；没有 token 时请求会收到可读的 HTTP 错误。
  }
  return '';
}

/**
 * 安全地获取请求头，绝不抛错：
 * 1. `context.getRequestHeaders()`（正常路径，带 X-CSRF-Token）
 * 2. 全局 `getRequestHeaders()`（兼容旧环境/测试桩）
 * 3. 兜底 `{ 'Content-Type': 'application/json' }`（尽量从 DOM 读 CSRF）
 *
 * 始终返回一份新对象，并保证带 Content-Type（JSON）。
 */
export function getRequestHeadersSafe(): Record<string, string> {
  let candidate: unknown;

  try {
    const context = getContext();
    if (typeof context.getRequestHeaders === 'function') {
      candidate = context.getRequestHeaders();
    }
  } catch {
    // 酒馆未就绪时走兜底。
  }

  if (!candidate) {
    try {
      const globalHeaders = (globalThis as any).getRequestHeaders;
      if (typeof globalHeaders === 'function') candidate = globalHeaders();
    } catch {
      // 忽略，继续兜底。
    }
  }

  const headers: Record<string, string> = {};
  if (candidate && typeof candidate === 'object' && !Array.isArray(candidate)) {
    for (const [key, value] of Object.entries(candidate as Record<string, unknown>)) {
      if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
        headers[key] = String(value);
      }
    }
  }

  const hasHeader = (name: string) =>
    Object.keys(headers).some(key => key.toLowerCase() === name.toLowerCase());

  if (!hasHeader('Content-Type')) headers['Content-Type'] = 'application/json';
  if (!hasHeader('X-CSRF-Token')) {
    const token = readDomCsrfToken();
    if (token) headers['X-CSRF-Token'] = token;
  }

  return headers;
}

async function readErrorDetail(response: any): Promise<string> {
  try {
    if (response && typeof response.text === 'function') {
      const text = await response.text();
      if (typeof text === 'string' && text.trim()) {
        try {
          const parsed = JSON.parse(text);
          if (parsed && typeof parsed === 'object') {
            const parts: string[] = [];
            if (typeof parsed.message === 'string' && parsed.message.trim()) parts.push(parsed.message.trim());
            if (typeof parsed.error === 'string' && parsed.error.trim()) parts.push(parsed.error.trim());
            else if (parsed.error && typeof parsed.error === 'object') {
              try {
                parts.push(JSON.stringify(parsed.error));
              } catch {
                // 忽略无法序列化的 error。
              }
            }
            if (parts.length > 0) return parts.join(' - ').slice(0, 600);
          }
        } catch {
          // 不是 JSON，直接返回文本。
        }
        return text.trim().slice(0, 600);
      }
    }
  } catch {
    // 读取响应体失败时不影响抛出可读的 HTTP 状态错误。
  }
  return '';
}

/**
 * 把 `extensionState` 保存到当前角色卡的 `data.extensions.smallphone`。
 *
 * 使用 SillyTavern 原生 `POST /api/characters/merge-attributes` 单条模式：
 *   body = { avatar: character.avatar, data: { extensions: { smallphone: state } } }
 * 必须用 `character.avatar` 定位 PNG（不能用角色名拼文件名）。
 *
 * 只有服务端返回 2xx 后才同步内存里的 `character.data.extensions.smallphone`；
 * 失败时内存保持原样，并抛出带 HTTP 状态/服务端信息的 TavernAdapterError。
 *
 * `memoryValue`：写回内存的值（默认同 extensionState）。V0.2 §8 哨兵协议下，
 * 网络请求里被删对象键的位置是 `__@@UNSET@@__` 哨兵字符串（服务端见到才真正删除），
 * 内存里应保留干净状态——调用方传干净值即可。
 * `keepalive`：fetch 带 keepalive（§7 beforeunload 尽力补发最后一次保存；>64KB 会被浏览器拒绝，尽力而为）。
 */
export async function persistCardExtension(
  character: TavernCharacter,
  extensionState: unknown,
  options: { memoryValue?: unknown; keepalive?: boolean } = {},
): Promise<void> {
  if (!character || typeof character !== 'object') {
    throw new TavernAdapterError('保存角色卡失败：当前角色不存在或尚未加载。');
  }

  const avatar = character.avatar;
  if (typeof avatar !== 'string' || avatar.trim() === '') {
    throw new TavernAdapterError(
      '保存角色卡失败：当前角色缺少 avatar 文件名，无法定位酒馆角色卡。',
    );
  }

  const fetchImpl = (globalThis as any).fetch;
  if (typeof fetchImpl !== 'function') {
    throw new TavernAdapterError('保存角色卡失败：当前环境不支持 fetch。');
  }

  // 严格按酒馆 /merge-attributes 单条模式的格式提交；不包含旧 tavern_helper 数据。
  const payload = {
    avatar,
    data: {
      extensions: {
        smallphone: extensionState,
      },
    },
  };

  let body: string;
  try {
    body = JSON.stringify(payload);
  } catch (error) {
    throw new TavernAdapterError('保存角色卡失败：小手机状态无法序列化为 JSON。', {
      cause: error,
    });
  }

  let response: any;
  try {
    response = await fetchImpl('/api/characters/merge-attributes', {
      method: 'POST',
      headers: getRequestHeadersSafe(),
      body,
      ...(options.keepalive === true ? { keepalive: true } : {}),
    } as RequestInit);
  } catch (error) {
    throw new TavernAdapterError(
      `保存角色卡失败：无法连接酒馆服务器（${describeError(error)}）。角色卡内原数据未改动。`,
      { cause: error },
    );
  }

  if (!response || typeof response !== 'object' || !response.ok) {
    const status = response && typeof response.status === 'number' ? response.status : 0;
    const statusText = response && typeof response.statusText === 'string' ? response.statusText : '';
    const detail = await readErrorDetail(response);
    const statusPart = status ? `HTTP ${status}${statusText ? ` ${statusText}` : ''}` : '未知状态';
    throw new TavernAdapterError(
      `保存角色卡失败：酒馆返回 ${statusPart}${detail ? `（${detail}）` : ''}。角色卡内原数据未改动。`,
    );
  }

  // 只有服务端确认保存成功后才同步 live 内存对象，失败时不动旧数据。
  const memoryExtension = options.memoryValue !== undefined ? options.memoryValue : extensionState;
  const data: TavernCharacterData = character.data && typeof character.data === 'object'
    ? character.data
    : {};
  const extensions: Record<string, any> =
    data.extensions && typeof data.extensions === 'object' ? data.extensions : {};
  extensions.smallphone = memoryExtension;
  data.extensions = extensions;
  character.data = data;
}
