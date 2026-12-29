import { reactive, toRaw } from 'vue';
import {
  loadCardState,
  onActiveCharacterChange,
  saveCardState,
  UNSET_SENTINEL,
  type CardState,
} from '../core/card-state';
import {
  getActiveChatId,
  getActiveCharacter,
  getContext,
  isTavernAvailable,
  type TavernCharacter,
} from '../platform/tavern';
import type { ModuleId } from '../shared/types';
import { adoptSentUserMessagesForChat } from '../modules/messages/outgoing-store';
import {
  CHAT_STATE_SCHEMA_VERSION,
  archiveLegacyCardContent,
  archiveLegacyCardMessages,
  readChatScopedState,
  saveChatScopedState,
  takeLegacyMessagesForChat,
} from './chat-state';

export interface PhoneUiStore {
  ready: boolean;
  visible: boolean;
  error: string | null;
  savedAt: number | null;
  saving: boolean;
  saveError: string | null;
  character: TavernCharacter | null;
  /** 当前聊天文件名（没有聊天/酒馆未就绪时为 null）。 */
  chatId: string | null;
  state: CardState | null;
  activeModule: ModuleId | null;
  activeConversation: string | null;
  initialized: boolean;
}

export const phoneStore = reactive<PhoneUiStore>({
  ready: false,
  visible: false,
  error: null,
  savedAt: null,
  saving: false,
  saveError: null,
  character: null,
  chatId: null,
  state: null,
  activeModule: null,
  activeConversation: null,
  initialized: false,
});

let offCharacterChange: (() => void) | null = null;
let saveTimer: ReturnType<typeof setTimeout> | null = null;
let loading = false;

/** 是否有未保存改动（防抖挂起或保存进行中）；§7 保存完成之前禁止关闭。 */
let hasPendingChanges = false;
/** §7 beforeunload 拦截是否已安装。 */
let unloadGuardInstalled = false;

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function isRecord(value: unknown): value is Record<string, any> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isMessagesState(value: unknown): value is { records: unknown[]; [key: string]: unknown } {
  return isRecord(value) && Array.isArray(value.records);
}

/**
 * V1.8.0：聊天文件承载全部「内容数据」（随聊天生灭），角色卡只保留角色级数据。
 * - 聊天级（每个聊天独立、新聊天为空）：消息总账、聊天注册表、论坛/动态/直播/邮箱/
 *   日历/日记/浏览器/地图/音乐/电话/人物/相机、AI 内容块记账（app-content）；
 * - 角色级（同一张卡所有聊天共用）：联系人/群登记（profile）、素材库（assets）、
 *   全部设置（settings，含 API/绘图/预设/自动回复/上下文注入参数/显示设置）。
 * - V1.9.0：不再写世界书条目（改为 context-inject.ts 直接注入提示词）；旧版留在角色卡
 *   的 `modules.worldbook-sync` 簿记由保存层哨兵删除。
 */
const CHAT_SCOPED_MODULE_KEYS: readonly string[] = [
  'messages',
  'chats',
  'forum',
  'dynamic',
  'live',
  'email',
  'calendar',
  'diary',
  'browser',
  'map',
  'music',
  'phone',
  'utility',
  'camera',
  'app-content',
];

/** 角色卡持久化时保留的顶层 key（profile/assets/settings + updatedAt 等）。 */
function isCardLevelModuleKey(key: string): boolean {
  return !CHAT_SCOPED_MODULE_KEYS.includes(key);
}

/** 模块值是否携带真实内容（空壳不算，不触发归档/迁移）。 */
function hasMeaningfulModulePayload(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return Object.keys(value).length > 0;
}

function hasLegacyMessagePayload(value: unknown): boolean {
  if (!isMessagesState(value)) return false;
  return (
    value.records.length > 0 ||
    (Array.isArray(value.ignoredIds) && value.ignoredIds.length > 0) ||
    isRecord(value.lastDeleted)
  );
}

/** 把当前酒馆聊天正文拼起来，仅用于判断旧版记录属于哪个聊天（编号是否出现在正文里）。 */
function readChatTextForLegacyMigration(): string {
  try {
    const context = getContext() as unknown as { chat?: unknown };
    if (!Array.isArray(context.chat)) return '';
    let text = '';
    for (const item of context.chat) {
      if (isRecord(item) && typeof item.mes === 'string') text += `${item.mes}\n`;
    }
    return text;
  } catch {
    return '';
  }
}

interface AttachChatMessagesResult {
  /** 从旧版归档迁移了消息进当前聊天。 */
  migrated: boolean;
  /** 角色卡里还有旧版聊天级模块（需要随后保存角色卡，用哨兵删除它们）。 */
  archivedLegacy: boolean;
}

/**
 * V1.9.0：给状态挂上「当前聊天」的内容模块（messages + 全部内容数据）。
 * 数据与聊天绑死：聊天文件里有什么就用什么，读不到就直接清空（不再把角色卡里的
 * 旧内容迁给当前聊天——1.8.x 的认领迁移废除）：
 * 1. 聊天文件头 `chat_metadata.smallphone.modules` 里已有的聊天级模块 → 直接进 state；
 * 2. 角色卡里残留的旧版聊天级模块（1.8.x 及更早存卡）→ 归档备份后从内存清除，
 *    保存时由哨兵从角色卡删除；**绝不迁给当前聊天**；
 * 3. messages 沿用 V1.6 规则：聊天文件里有就用；没有则按 sourceChatId/正文编号从
 *    归档匹配（新聊天匹配不到 → 空总账）。
 */
function attachChatMessagesToState(
  state: CardState,
  chatId: string,
  avatar: string,
): AttachChatMessagesResult {
  if (!isRecord(state.modules)) state.modules = {};
  const modules = state.modules as Record<string, unknown>;
  // 1) 角色卡里残留的旧版聊天级模块：归档备份 → 从内存清除（不迁移）。
  let archivedLegacy = false;
  const chatState = readChatScopedState();
  const storedModules = chatState && isRecord(chatState.modules) ? chatState.modules : null;
  for (const key of CHAT_SCOPED_MODULE_KEYS) {
    if (key === 'messages') continue;
    const legacy = modules[key];
    if (!hasMeaningfulModulePayload(legacy)) continue;
    archiveLegacyCardContent(avatar, key, legacy);
    archivedLegacy = true;
    // 数据与聊天绑死：卡内旧副本一律清除（新聊天为空；聊天文件里已有的不受影响）。
    delete modules[key];
  }

  // 2) messages：聊天文件里有就用聊天文件的；否则按归档匹配迁移（匹配不到 → 空总账）。
  const storedMessages = storedModules && isMessagesState(storedModules.messages)
    ? storedModules.messages
    : null;
  const legacyMessages = modules.messages;
  if (hasLegacyMessagePayload(legacyMessages)) {
    archiveLegacyCardMessages(avatar, legacyMessages);
    archivedLegacy = true;
  }
  if (storedMessages) {
    modules.messages = storedMessages;
  } else {
    const migrated = chatId
      ? takeLegacyMessagesForChat(avatar, chatId, readChatTextForLegacyMigration())
      : null;
    modules.messages = migrated ?? { records: [] };
    if (migrated) archivedLegacy = true;
  }

  // 3) 其余内容模块：聊天文件里有 → 进 state；没有 → 保持缺省（各模块自己 normalize 空态）。
  for (const key of CHAT_SCOPED_MODULE_KEYS) {
    if (key === 'messages') continue;
    const stored = storedModules && isRecord(storedModules[key]) ? storedModules[key] : null;
    if (stored) modules[key] = stored;
  }
  return { migrated: false, archivedLegacy };
}

/** 角色卡持久化快照：排除全部聊天级模块（不改内存 state）。 */
function buildCardPersistState(state: CardState): CardState {
  const modules = isRecord(state.modules) ? { ...state.modules } : {};
  for (const key of CHAT_SCOPED_MODULE_KEYS) {
    delete (modules as Record<string, unknown>)[key];
  }
  return { ...state, modules };
}

/** beforeunload 的 keepalive 角色卡体：不包含消息，并显式哨兵删除旧版 messages key。 */
function buildCardKeepaliveState(state: CardState): CardState {
  const persist = buildCardPersistState(state);
  return {
    ...persist,
    modules: {
      ...persist.modules,
      ...Object.fromEntries(CHAT_SCOPED_MODULE_KEYS.map(key => [key, UNSET_SENTINEL])),
    },
  };
}

/**
 * 酒馆的 CHAT_CHANGED / CHARACTER_EDITED 回调。
 *
 * 注意：必须在 initializeStore 一开始就注册（即使当时还没有选中角色卡），
 * 否则插件加载早于角色就绪时会永远收不到后续的聊天切换事件 → 新聊天仍显示旧消息。
 */
function handleActiveCharacterChange(next: TavernCharacter | null): void {
  if (!next) {
    phoneStore.character = null;
    phoneStore.chatId = null;
    phoneStore.state = null;
    phoneStore.error = '当前没有选中角色卡。';
    return;
  }
  const nextChatId = getActiveChatId();
  const currentChatId = phoneStore.chatId ?? '';
  if (next.avatar === phoneStore.character?.avatar && phoneStore.state && nextChatId === currentChatId) {
    // 同一张卡、同一个聊天（例如 CHARACTER_EDITED）：重读角色卡，保留当前聊天的消息。
    // 聊天切换（即使还是同一张卡）必须走下面的 reload，重新读取新聊天文件里的消息。
    if (!phoneStore.saving) {
      try {
        const loadedNext = loadCardState(next);
        if (loadedNext.source === 'smallphone') {
          const attachedNext = attachChatMessagesToState(loadedNext.state, nextChatId, next.avatar ?? '');
          phoneStore.state = loadedNext.state;
          phoneStore.character = next;
          phoneStore.savedAt = loadedNext.state.updatedAt || null;
          if (attachedNext.migrated || attachedNext.archivedLegacy) void saveNow();
        }
      } catch (error) {
        phoneStore.error = errorMessage(error);
      }
    }
    return;
  }
  void reloadForCharacter(next, nextChatId);
}

/**
 * §7 保存完成之前禁止关闭：
 * - 存在未保存改动（防抖挂起 / 保存进行中）时拦截 beforeunload，浏览器弹「确定离开」确认；
 * - 用户确认离开时用 keepalive fetch 尽力补发最后一次保存（>64KB 会被浏览器拒绝，尽力而为）。
 */
function handleBeforeUnload(event: BeforeUnloadEvent): void {
  if (!hasPendingChanges) return;
  try {
    // 尽力补发最后一次保存（keepalive；payload 过大时浏览器拒绝，属预期内的尽力而为）。
    const character = phoneStore.character;
    const state = phoneStore.state;
    if (character && state && typeof (globalThis as any).fetch === 'function') {
      const keepaliveState = buildCardKeepaliveState(toRaw(state) as CardState);
      const body = JSON.stringify({
        avatar: character.avatar,
        data: { extensions: { smallphone: keepaliveState } },
      });
      void (globalThis as any).fetch('/api/characters/merge-attributes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
      });
    }
    // 聊天级内容数据（消息 + 全部内容模块）尽力写进当前聊天文件头并调用酒馆保存。
    try {
      const rawModules = (toRaw(state) as CardState | null)?.modules;
      if (state && isRecord(rawModules) && getActiveChatId()) {
        const chatState = readChatScopedState();
        const chatModules: Record<string, unknown> = { ...(chatState?.modules ?? {}) };
        for (const key of CHAT_SCOPED_MODULE_KEYS) {
          const value = rawModules[key];
          if (value !== undefined) chatModules[key] = value;
        }
        void saveChatScopedState({
          schemaVersion: CHAT_STATE_SCHEMA_VERSION,
          modules: chatModules,
          updatedAt: Date.now(),
        }).catch(() => undefined);
      }
    } catch {
      // 卸载阶段尽力而为。
    }
  } catch {
    // 卸载阶段尽力而为。
  }
  event.preventDefault();
  // Chrome 需要 returnValue 才会弹确认框。
  event.returnValue = '';
}

function ensureUnloadGuard(): void {
  if (unloadGuardInstalled || typeof window === 'undefined') return;
  window.addEventListener('beforeunload', handleBeforeUnload);
  unloadGuardInstalled = true;
}

/**
 * Load the active card once at extension startup.
 * If this is the first run for the card, persist the seed state immediately so
 * a reload doesn't have to rebuild it and so the card truly owns the data.
 */
export async function initializeStore(): Promise<void> {
  if (phoneStore.initialized || loading) return;
  loading = true;
  try {
    if (!isTavernAvailable()) {
      phoneStore.error = '酒馆还没准备好，请稍后刷新页面。';
      return;
    }
    // 先注册监听，再读当前状态：插件可能比角色选择更早加载完成。
    if (!offCharacterChange) {
      offCharacterChange = onActiveCharacterChange(handleActiveCharacterChange);
    }
    const character = getActiveCharacter();
    const chatId = getActiveChatId();
    phoneStore.character = character;
    phoneStore.chatId = chatId || null;
    if (!character) {
      phoneStore.error = '当前没有选中角色卡，请先进到一张角色卡。';
      phoneStore.ready = true;
      phoneStore.initialized = true;
      return;
    }
    const loaded = loadCardState(character);
    const attached = attachChatMessagesToState(loaded.state, chatId, character.avatar ?? '');
    // 本机用户消息老副本（无 chatId）按「编号出现在当前聊天正文」补写归属。
    try {
      adoptSentUserMessagesForChat(character.avatar ?? '', chatId, readChatTextForLegacyMigration());
    } catch {
      // 补写失败不影响加载。
    }
    phoneStore.state = loaded.state;
    phoneStore.savedAt = loaded.state.updatedAt || null;
    phoneStore.error = null;
    phoneStore.ready = true;
    phoneStore.initialized = true;
    if (loaded.isNew || attached.migrated || attached.archivedLegacy) {
      await saveNow();
    }
  } catch (error) {
    phoneStore.error = errorMessage(error);
    phoneStore.ready = true;
    phoneStore.initialized = true;
  } finally {
    loading = false;
  }
}

export async function reloadForCharacter(
  character: TavernCharacter | null = getActiveCharacter(),
  chatId: string = getActiveChatId(),
): Promise<void> {
  try {
    // Do not let an older card's pending write overwrite the next card.
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    phoneStore.character = character;
    phoneStore.chatId = chatId || null;
    phoneStore.error = null;
    phoneStore.activeModule = null;
    phoneStore.activeConversation = null;
    if (!character) {
      phoneStore.state = null;
      phoneStore.error = '当前没有选中角色卡。';
      return;
    }
    const loaded = loadCardState(character);
    const attached = attachChatMessagesToState(loaded.state, chatId, character.avatar ?? '');
    // 本机用户消息老副本（无 chatId）按「编号出现在当前聊天正文」补写归属。
    try {
      adoptSentUserMessagesForChat(character.avatar ?? '', chatId, readChatTextForLegacyMigration());
    } catch {
      // 补写失败不影响加载。
    }
    phoneStore.state = loaded.state;
    phoneStore.savedAt = loaded.state.updatedAt || null;
    phoneStore.saveError = null;
    if (loaded.isNew || attached.migrated || attached.archivedLegacy) await saveNow();
  } catch (error) {
    phoneStore.state = null;
    phoneStore.error = errorMessage(error);
  }
}

/** Debounced save for normal UI edits. */
export function scheduleSave(delay = 350): void {
  hasPendingChanges = true;
  ensureUnloadGuard();
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = null;
    void saveNow();
  }, delay);
}

/** Save now (awaited by explicit actions and tests). */
export async function saveNow(): Promise<boolean> {
  const character = phoneStore.character;
  const state = phoneStore.state;
  if (!character || !state) return false;
  phoneStore.saving = true;
  hasPendingChanges = true;
  try {
    const rawState = toRaw(state) as CardState;
    const liveChatId = getActiveChatId();
    const trackedChatId = phoneStore.chatId ?? '';

    if (trackedChatId && liveChatId && trackedChatId !== liveChatId) {
      // 聊天已经切走：绝不能把旧聊天的消息写进新聊天文件。
      // 这时整个 state 都属于旧聊天，连角色卡也不保存（避免把旧聊天状态写进新聊天上下文）。
      phoneStore.saveError = '聊天已切换，本次保存已取消。';
      return false;
    }

    // 先存聊天文件里的内容数据（消息总账 + 全部内容模块）。聊天文件保存失败时
    // **不继续保存角色卡**：尤其不能发哨兵删掉角色卡里仍未迁移的旧数据备份，否则会丢数据。
    const chatId = trackedChatId || liveChatId;
    if (chatId && isRecord(rawState.modules)) {
      try {
        const chatState = readChatScopedState();
        const chatModules: Record<string, unknown> = { ...(chatState?.modules ?? {}) };
        for (const key of CHAT_SCOPED_MODULE_KEYS) {
          const value = (rawState.modules as Record<string, unknown>)[key];
          if (value !== undefined) chatModules[key] = toRaw(value as Record<string, unknown>);
        }
        await saveChatScopedState({
          schemaVersion: CHAT_STATE_SCHEMA_VERSION,
          modules: chatModules,
          updatedAt: Date.now(),
        });
      } catch (error) {
        phoneStore.saveError = errorMessage(error);
        return false;
      }
    }

    try {
      // 角色卡只保存 profile/assets/settings；聊天级模块一律哨兵删除（含旧版误存的）。
      const persistState = buildCardPersistState(rawState);
      await saveCardState(toRaw(character) as TavernCharacter, rawState, {
        persistState,
      unsetModuleKeys: [...CHAT_SCOPED_MODULE_KEYS, 'worldbook-sync'],
      });
    } catch (error) {
      phoneStore.saveError = errorMessage(error);
      return false;
    }

    phoneStore.savedAt = rawState.updatedAt;
    phoneStore.saveError = null;
    hasPendingChanges = false;
    // V1.9.0 上下文注入：保存成功后（与保存防抖同节奏）按当前聊天数据刷新注入。
    // 内容没变时内部直接跳过；失败只记日志，不影响保存主流程。
    try {
      const { requestContextInject } = await import('./context-inject');
      void requestContextInject();
    } catch {
      // 动态加载失败不影响保存。
    }
    return true;
  } finally {
    phoneStore.saving = false;
  }
}

export function openPhone(): void {
  phoneStore.visible = true;
  if (!phoneStore.initialized) void initializeStore();
}

export function closePhone(): void {
  phoneStore.visible = false;
}

export function togglePhone(): void {
  if (phoneStore.visible) closePhone();
  else openPhone();
}

export function openModule(moduleId: ModuleId): void {
  phoneStore.activeModule = moduleId;
  phoneStore.activeConversation = null;
}

export function goHome(): void {
  phoneStore.activeModule = null;
  phoneStore.activeConversation = null;
}

export function openConversation(name: string, moduleId: ModuleId = 'messages'): void {
  phoneStore.activeModule = moduleId;
  phoneStore.activeConversation = name;
}

export function stopStore(): void {
  if (saveTimer) clearTimeout(saveTimer);
  offCharacterChange?.();
  offCharacterChange = null;
  // 卸载时移除 beforeunload 拦截（扩展热重载后由新实例重装）。
  if (unloadGuardInstalled && typeof window !== 'undefined') {
    window.removeEventListener('beforeunload', handleBeforeUnload);
    unloadGuardInstalled = false;
  }
  hasPendingChanges = false;
}

/** 只读状态（测试/诊断用）：当前是否存在未保存改动。 */
export function hasUnsavedChanges(): boolean {
  return hasPendingChanges;
}
