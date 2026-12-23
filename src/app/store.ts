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

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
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
  try {
    await saveCardState(toRaw(character), toRaw(state) as CardState);
    phoneStore.savedAt = state.updatedAt;
    phoneStore.saveError = null;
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
}
