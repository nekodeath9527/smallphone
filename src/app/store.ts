import { reactive, toRaw } from 'vue';
import {
  loadCardState,
  onActiveCharacterChange,
  saveCardState,
  type CardState,
} from '../core/card-state';
import {
  getActiveCharacter,
  isTavernAvailable,
  type TavernCharacter,
} from '../platform/tavern';
import type { ModuleId } from '../shared/types';

export interface PhoneUiStore {
  ready: boolean;
  visible: boolean;
  error: string | null;
  savedAt: number | null;
  saving: boolean;
  saveError: string | null;
  character: TavernCharacter | null;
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
      const body = JSON.stringify({
        avatar: character.avatar,
        data: { extensions: { smallphone: state } },
      });
      void (globalThis as any).fetch('/api/characters/merge-attributes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
      });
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
    const character = getActiveCharacter();
    phoneStore.character = character;
    if (!character) {
      phoneStore.error = '当前没有选中角色卡，请先进到一张角色卡。';
      phoneStore.ready = true;
      phoneStore.initialized = true;
      return;
    }
    const loaded = loadCardState(character);
    phoneStore.state = loaded.state;
    phoneStore.savedAt = loaded.state.updatedAt || null;
    phoneStore.error = null;
    phoneStore.ready = true;
    phoneStore.initialized = true;
    if (loaded.isNew) {
      await saveNow();
    }
    offCharacterChange?.();
    offCharacterChange = onActiveCharacterChange(next => {
      if (!next) {
        phoneStore.character = null;
        phoneStore.state = null;
        phoneStore.error = '当前没有选中角色卡。';
        return;
      }
      if (next.avatar === phoneStore.character?.avatar && phoneStore.state) {
        // Still the same card. If it was edited elsewhere, reload and pick up
        // the changed state unless we're currently saving our own update.
        if (!phoneStore.saving) {
          try {
            const loadedNext = loadCardState(next);
            if (loadedNext.source === 'smallphone') {
              phoneStore.state = loadedNext.state;
              phoneStore.character = next;
            }
          } catch (error) {
            phoneStore.error = errorMessage(error);
          }
        }
        return;
      }
      void reloadForCharacter(next);
    });
  } catch (error) {
    phoneStore.error = errorMessage(error);
    phoneStore.ready = true;
    phoneStore.initialized = true;
  } finally {
    loading = false;
  }
}

export async function reloadForCharacter(character: TavernCharacter | null = getActiveCharacter()): Promise<void> {
  try {
    // Do not let an older card's pending write overwrite the next card.
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    phoneStore.character = character;
    phoneStore.error = null;
    phoneStore.activeModule = null;
    phoneStore.activeConversation = null;
    if (!character) {
      phoneStore.state = null;
      phoneStore.error = '当前没有选中角色卡。';
      return;
    }
    const loaded = loadCardState(character);
    phoneStore.state = loaded.state;
    phoneStore.savedAt = loaded.state.updatedAt || null;
    phoneStore.saveError = null;
    if (loaded.isNew) await saveNow();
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
    await saveCardState(toRaw(character), toRaw(state) as CardState);
    phoneStore.savedAt = state.updatedAt;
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
  } catch (error) {
    phoneStore.saveError = errorMessage(error);
    return false;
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
