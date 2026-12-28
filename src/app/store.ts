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
import {
  CHAT_STATE_SCHEMA_VERSION,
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
  /** 角色卡里还有旧版 messages（需要随后保存角色卡，让哨兵删除它）。 */
  archivedLegacy: boolean;
}

/**
 * 给角色卡状态挂上「当前聊天」的消息模块：
 * 1. 聊天文件头 `chat_metadata.smallphone.messages` 已有 → 直接使用；
 * 2. 没有 → 把角色卡里旧版 messages 归档（过渡备份），再按当前 chatId/正文编号
 *    从归档里取回属于本聊天的记录；没有匹配就初始化空 records（新聊天不读旧聊天）；
 * 3. 角色卡里的 messages 不再保留（保存时由 unsetModuleKeys 哨兵删除）。
 */
function attachChatMessagesToState(
  state: CardState,
  chatId: string,
  avatar: string,
): AttachChatMessagesResult {
  if (!isRecord(state.modules)) state.modules = {};
  const modules = state.modules as Record<string, unknown>;
  const legacy = modules.messages;
  let archivedLegacy = false;
  if (hasLegacyMessagePayload(legacy)) {
    archiveLegacyCardMessages(avatar, legacy);
    archivedLegacy = true;
  }

  const chatState = readChatScopedState();
  const stored = chatState && isMessagesState(chatState.modules.messages)
    ? chatState.modules.messages
    : null;
  if (stored) {
    modules.messages = stored;
    return { migrated: false, archivedLegacy };
  }

  const migrated = chatId
    ? takeLegacyMessagesForChat(avatar, chatId, readChatTextForLegacyMigration())
    : null;
  if (migrated) {
    modules.messages = migrated;
    return { migrated: true, archivedLegacy };
  }

  modules.messages = { records: [] };
  return { migrated: false, archivedLegacy };
}

/** 角色卡持久化快照：排除只属于聊天的 messages 模块（不改内存 state）。 */
function buildCardPersistState(state: CardState): CardState {
  const modules = isRecord(state.modules) ? { ...state.modules } : {};
  delete (modules as Record<string, unknown>).messages;
  return { ...state, modules };
}

/** beforeunload 的 keepalive 角色卡体：不包含消息，并显式哨兵删除旧版 messages key。 */
function buildCardKeepaliveState(state: CardState): CardState {
  const persist = buildCardPersistState(state);
  return {
    ...persist,
    modules: { ...persist.modules, messages: UNSET_SENTINEL },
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
    // 聊天级消息尽力写进当前聊天文件头并调用酒馆保存。
    try {
      const rawMessages = (toRaw(state) as CardState | null)?.modules?.messages;
      if (state && isMessagesState(rawMessages) && getActiveChatId()) {
        const chatState = readChatScopedState();
        void saveChatScopedState({
          schemaVersion: CHAT_STATE_SCHEMA_VERSION,
          modules: { ...(chatState?.modules ?? {}), messages: rawMessages },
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
    const messages = isRecord(rawState.modules) ? rawState.modules.messages : undefined;

    if (trackedChatId && liveChatId && trackedChatId !== liveChatId) {
      // 聊天已经切走：绝不能把旧聊天的消息写进新聊天文件。
      // 这时整个 state 都属于旧聊天，连角色卡也不保存（避免把旧聊天状态写进新聊天上下文）。
      phoneStore.saveError = '聊天已切换，本次保存已取消。';
      return false;
    }

    // 先存聊天文件里的消息总账。聊天文件保存失败时**不继续保存角色卡**：
    // 尤其不能发 messages 哨兵去删掉角色卡里仍存在的旧消息备份，否则会丢消息。
    const chatId = trackedChatId || liveChatId;
    if (chatId && isMessagesState(messages)) {
      try {
        const chatState = readChatScopedState();
        await saveChatScopedState({
          schemaVersion: CHAT_STATE_SCHEMA_VERSION,
          modules: { ...(chatState?.modules ?? {}), messages: toRaw(messages) },
          updatedAt: Date.now(),
        });
      } catch (error) {
        phoneStore.saveError = errorMessage(error);
        return false;
      }
    }

    try {
      // 角色卡只保存 profile/assets/其他模块；旧版误存的 messages 用哨兵删除。
      const persistState = buildCardPersistState(rawState);
      await saveCardState(toRaw(character) as TavernCharacter, rawState, {
        persistState,
        unsetModuleKeys: ['messages'],
      });
    } catch (error) {
      phoneStore.saveError = errorMessage(error);
      return false;
    }

    phoneStore.savedAt = rawState.updatedAt;
    phoneStore.saveError = null;
    hasPendingChanges = false;
    // V0.2 §4.5 静默回流：保存成功后（与保存防抖同节奏）同步世界书条目。
    // 指纹没变时内部直接跳过；失败只记日志，不影响保存主流程。
    try {
      const { requestWorldbookSync } = await import('./worldbook-sync');
      void requestWorldbookSync();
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
