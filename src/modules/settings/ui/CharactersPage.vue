<script setup lang="ts">
/**
 * 设置 · 角色数据（可编辑）
 *
 * 列表视图：角色（联系人）+ 群聊，可添加 / 点条目进编辑 / 保存到角色卡。
 * 角色编辑：头像、姓名、网名、内部ID、邮箱、聊天背景、动态背景、线上聊天风格；
 *   角色码只读（新角色自动分配 01–FF 最小未用值，00 留给用户）。
 * 群聊编辑：头像、群名、重要人物多选（用户固定第一）、其他成员、群简介、聊天背景。
 *
 * 新增 / 删除就地改 state 并 `scheduleSave()`；编辑表单为草稿，点保存按钮才写回。
 */
import { computed, ref } from 'vue';
import { phoneStore, scheduleSave } from '../../../app/store';
import { readImageLibrary } from '../library-editor';
import {
  addContact,
  addGroup,
  createContactDraft,
  createGroupDraft,
  listContactRows,
  listGroupRows,
  removeContact,
  removeGroup,
  updateContact,
  updateGroup,
  withUserFirst,
  type ContactDraft,
  type ContactEditableKey,
  type GroupDraft,
  type GroupEditableKey,
} from '../character-editor';

type ViewMode = 'list' | 'contact' | 'group';

const view = ref<ViewMode>('list');
const revision = ref(0);
const contactDraft = ref<ContactDraft | null>(null);
const groupDraft = ref<GroupDraft | null>(null);
const pendingDelete = ref<string | null>(null);
const notice = ref<string | null>(null);
const noticeIsError = ref(false);

/** 避免在模板插值里直接写 `{{user}}`（会被 Vue 当成插值结束标记）。 */
const userToken = '{{user}}';

const CONTACT_BG_FIELDS: ReadonlyArray<{ key: 'chatBg' | 'dynamicBg'; label: string; hook: string }> = [
  { key: 'chatBg', label: '聊天背景', hook: 'character-chat-bg' },
  { key: 'dynamicBg', label: '动态背景', hook: 'character-dynamic-bg' },
];

const contactRows = computed(() => {
  void revision.value;
  return listContactRows(phoneStore.state);
});
const groupRows = computed(() => {
  void revision.value;
  return listGroupRows(phoneStore.state);
});
const avatars = computed(() => {
  void revision.value;
  return readImageLibrary(phoneStore.state, 'avatars');
});
const backgrounds = computed(() => {
  void revision.value;
  return readImageLibrary(phoneStore.state, 'backgrounds');
});

const stateAvailable = computed(() => {
  const state = phoneStore.state as unknown as { profile?: { user?: unknown } } | null;
  return !!state && typeof state === 'object'
    && !!state.profile && typeof state.profile === 'object'
    && !!state.profile.user && typeof state.profile.user === 'object';
});

const AVATAR_TONES = ['#f78fa7', '#7da2f5', '#f6b56b', '#71cfa4', '#b39df5', '#66c2e6'];
function avatarTone(name: string): string {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0;
  return AVATAR_TONES[hash % AVATAR_TONES.length] ?? '#b39df5';
}
function initialOf(name: string): string {
  return Array.from(name.trim())[0] ?? '?';
}

function bump(): void {
  revision.value += 1;
}

function setNotice(text: string | null, isError = false): void {
  notice.value = text;
  noticeIsError.value = isError;
}

function backToList(): void {
  view.value = 'list';
  contactDraft.value = null;
  groupDraft.value = null;
  pendingDelete.value = null;
  setNotice(null);
}

function openContact(index: number): void {
  const draft = createContactDraft(phoneStore.state, index);
  if (!draft) {
    setNotice('找不到这个角色，可能已被删除。', true);
    return;
  }
  contactDraft.value = draft;
  groupDraft.value = null;
  view.value = 'contact';
  pendingDelete.value = null;
  setNotice(null);
}

function openGroup(index: number): void {
  const draft = createGroupDraft(phoneStore.state, index);
  if (!draft) {
    setNotice('找不到这个群聊，可能已被删除。', true);
    return;
  }
  groupDraft.value = draft;
  contactDraft.value = null;
  view.value = 'group';
  pendingDelete.value = null;
  setNotice(null);
}

function createContact(): void {
  const result = addContact(phoneStore.state);
  if (!result.ok || typeof result.index !== 'number') {
    setNotice(result.error ?? '添加角色失败。', true);
    return;
  }
  bump();
  scheduleSave();
  openContact(result.index);
  setNotice(`已新增角色「${String(result.contact?.name ?? '新角色')}」，填写资料后点「保存角色」。`);
}

function createGroup(): void {
  const result = addGroup(phoneStore.state);
  if (!result.ok || typeof result.index !== 'number') {
    setNotice(result.error ?? '添加群聊失败。', true);
    return;
  }
  bump();
  scheduleSave();
  openGroup(result.index);
  setNotice(`已新增群聊「${String(result.group?.name ?? '新群聊')}」，填写资料后点「保存群聊」。`);
}

function saveContact(): void {
  const draft = contactDraft.value;
  if (!draft) return;
  const patch: Partial<Record<ContactEditableKey, string>> = {
    name: draft.name,
    nickname: draft.nickname,
    id: draft.id,
    email: draft.email,
    avatar: draft.avatar,
    chatBg: draft.chatBg,
    dynamicBg: draft.dynamicBg,
    onlineStyle: draft.onlineStyle,
  };
  const result = updateContact(phoneStore.state, draft.index, patch);
  if (!result.ok) {
    setNotice(result.error ?? '保存角色失败。', true);
    return;
  }
  if (result.changed.length === 0) {
    setNotice('没有改动，无需保存。');
    return;
  }
  scheduleSave();
  bump();
  const fresh = createContactDraft(phoneStore.state, draft.index);
  if (fresh) contactDraft.value = fresh;
  setNotice(`已保存角色「${fresh?.name ?? draft.name}」（${result.changed.length} 项）。`);
}

function requestDeleteContact(): void {
  const draft = contactDraft.value;
  if (!draft) return;
  if (pendingDelete.value !== 'contact') {
    pendingDelete.value = 'contact';
    setNotice('再点一次「确认删除」以删除这个角色。');
    return;
  }
  const result = removeContact(phoneStore.state, draft.index);
  if (!result.ok) {
    setNotice(result.error ?? '删除角色失败。', true);
    return;
  }
  scheduleSave();
  bump();
  backToList();
  setNotice(`已删除角色「${result.removed?.name ?? ''}」。`);
}

function saveGroup(): void {
  const draft = groupDraft.value;
  if (!draft) return;
  const patch: Partial<Record<GroupEditableKey, unknown>> = {
    name: draft.name,
    avatar: draft.avatar,
    chatBg: draft.chatBg,
    description: draft.description,
    otherMembers: draft.otherMembers,
    mainMembers: draft.mainMembers,
  };
  const result = updateGroup(phoneStore.state, draft.index, patch);
  if (!result.ok) {
    setNotice(result.error ?? '保存群聊失败。', true);
    return;
  }
  if (result.changed.length === 0) {
    setNotice('没有改动，无需保存。');
    return;
  }
  scheduleSave();
  bump();
  const fresh = createGroupDraft(phoneStore.state, draft.index);
  if (fresh) groupDraft.value = fresh;
  setNotice(`已保存群聊「${fresh?.name ?? draft.name}」（${result.changed.length} 项）。`);
}

function toggleMainMember(name: string): void {
  const draft = groupDraft.value;
  if (!draft) return;
  if (name === draft.userMember) return;
  const rest = draft.mainMembers.filter(member => member !== name);
  if (draft.mainMembers.includes(name)) {
    draft.mainMembers = withUserFirst(rest, draft.userMember);
  } else {
    draft.mainMembers = withUserFirst([...rest, name], draft.userMember);
  }
}

function requestDeleteGroup(): void {
  const draft = groupDraft.value;
  if (!draft) return;
  if (pendingDelete.value !== 'group') {
    pendingDelete.value = 'group';
    setNotice('再点一次「确认删除」以删除这个群聊。');
    return;
  }
  const result = removeGroup(phoneStore.state, draft.index);
  if (!result.ok) {
    setNotice(result.error ?? '删除群聊失败。', true);
    return;
  }
  scheduleSave();
  bump();
  backToList();
  setNotice(`已删除群聊「${result.removed?.name ?? ''}」。`);
}

function saveCharacters(): void {
  if (view.value === 'contact') {
    saveContact();
    return;
  }
  if (view.value === 'group') {
    saveGroup();
    return;
  }
  scheduleSave();
  bump();
  setNotice(`已保存到角色卡（${contactRows.value.length} 位角色 / ${groupRows.value.length} 个群聊）。`);
}
</script>

<template>
  <section class="settings-section settings-page" data-sp-test="settings-subpage" data-settings-page="characters">
    <div
      v-if="notice"
      class="settings-notice"
      :class="{ 'settings-notice--error': noticeIsError }"
      data-sp-test="settings-notice"
      role="status"
    >{{ noticeIsError ? '⚠️' : '✅' }} {{ notice }}</div>

    <template v-if="stateAvailable">
      <!-- ============================== 列表 ============================== -->
      <template v-if="view === 'list'">
        <div class="settings-toolbar">
          <button type="button" class="settings-btn settings-btn--sm" data-sp-test="characters-add-contact" @click="createContact">＋ 添加角色</button>
          <button type="button" class="settings-btn settings-btn--sm settings-btn--ghost" data-sp-test="characters-add-group" @click="createGroup">＋ 添加群聊</button>
        </div>

        <div class="settings-detail-subtitle">角色（{{ contactRows.length }}）</div>
        <p v-if="contactRows.length === 0" class="settings-empty-line" data-sp-test="characters-empty">
          还没有角色，点「添加角色」创建第一个角色。
        </p>
        <div v-else class="settings-list" data-sp-test="characters-list">
          <button
            v-for="row in contactRows"
            :key="'c-' + row.index + '-' + row.id"
            type="button"
            class="settings-list-row"
            data-sp-test="characters-contact"
            :data-character-id="row.id"
            :data-character-index="row.index"
            @click="openContact(row.index)"
          >
            <span class="settings-mini-avatar" :style="{ background: row.avatar ? '#eef2ff' : avatarTone(row.nickname || row.name) }">
              <img v-if="row.avatar" :src="row.avatar" alt="" loading="lazy" draggable="false" />
              <template v-else>{{ initialOf(row.nickname || row.name) }}</template>
            </span>
            <span class="settings-contact-main">
              <span class="settings-contact-name">{{ row.nickname || row.name || '未命名角色' }}</span>
              <span class="settings-contact-sub">{{ row.name || '—' }}{{ row.id ? ' · 内部ID ' + row.id : '' }}</span>
            </span>
            <span class="settings-role">角色码 {{ row.roleLabel }}</span>
            <span class="settings-row-chevron" aria-hidden="true">›</span>
          </button>
        </div>

        <div class="settings-detail-subtitle">群聊（{{ groupRows.length }}）</div>
        <p v-if="groupRows.length === 0" class="settings-empty-line" data-sp-test="groups-empty">
          还没有群聊，点「添加群聊」创建第一个群聊。
        </p>
        <div v-else class="settings-list" data-sp-test="groups-list">
          <button
            v-for="row in groupRows"
            :key="'g-' + row.index + '-' + row.id"
            type="button"
            class="settings-list-row"
            data-sp-test="characters-group"
            :data-group-id="row.id"
            :data-group-index="row.index"
            @click="openGroup(row.index)"
          >
            <span class="settings-mini-avatar" :style="{ background: row.avatar ? '#eef2ff' : avatarTone(row.name) }">
              <img v-if="row.avatar" :src="row.avatar" alt="" loading="lazy" draggable="false" />
              <template v-else>{{ initialOf(row.name) }}</template>
            </span>
            <span class="settings-contact-main">
              <span class="settings-contact-name">{{ row.name || '未命名群聊' }}</span>
              <span class="settings-contact-sub">{{ row.memberLabel }}{{ row.id ? ' · 群ID ' + row.id : '' }}</span>
            </span>
            <span class="settings-row-chevron" aria-hidden="true">›</span>
          </button>
        </div>

        <div class="settings-actions">
          <button type="button" class="settings-btn" data-sp-test="characters-save" @click="saveCharacters">保存到角色卡</button>
        </div>
        <p class="settings-tip">
          新增 / 删除会立即写入角色卡并保存；点条目可编辑角色或群聊。角色码只读，新角色自动分配 01–FF 中最小未用值。
        </p>
      </template>

      <!-- ============================== 角色编辑 ============================== -->
      <template v-else-if="view === 'contact' && contactDraft">
        <div class="settings-editor-head">
          <button type="button" class="settings-btn settings-btn--sm settings-btn--ghost" data-sp-test="character-back" @click="backToList">‹ 返回列表</button>
          <span class="settings-role" data-sp-test="character-role-code">角色码 {{ contactDraft.roleLabel }}（只读）</span>
        </div>

        <div class="settings-card settings-form">
          <div class="settings-field">
            <span class="settings-field-label">头像</span>
            <div class="settings-avatar-row">
              <span class="settings-avatar-preview">
                <img v-if="contactDraft.avatar" :src="contactDraft.avatar" alt="头像预览" draggable="false" />
                <span v-else aria-hidden="true">{{ initialOf(contactDraft.nickname || contactDraft.name) }}</span>
              </span>
              <input
                v-model="contactDraft.avatar"
                class="settings-input"
                type="text"
                placeholder="头像图片链接（可留空）"
                data-sp-test="character-avatar"
                aria-label="角色头像"
              />
            </div>
            <div v-if="avatars.length > 0" class="settings-picker-grid" aria-label="从随机头像库选择">
              <button
                v-for="(url, index) in avatars"
                :key="'cav-' + index"
                type="button"
                class="settings-picker"
                :class="{ 'settings-picker--active': contactDraft.avatar === url }"
                :title="'使用随机头像 ' + (index + 1)"
                :aria-label="'使用随机头像 ' + (index + 1)"
                data-sp-test="character-avatar-option"
                :data-url="url"
                @click="contactDraft.avatar = url"
              >
                <img :src="url" alt="" loading="lazy" draggable="false" />
              </button>
            </div>
          </div>

          <label class="settings-field">
            <span class="settings-field-label">姓名</span>
            <input v-model="contactDraft.name" class="settings-input" type="text" placeholder="角色姓名" data-sp-test="character-name" aria-label="角色姓名" />
            <span class="settings-field-hint">角色真实姓名；不能为空，也不能与其它角色重名。</span>
          </label>
          <label class="settings-field">
            <span class="settings-field-label">网名</span>
            <input v-model="contactDraft.nickname" class="settings-input" type="text" placeholder="聊天列表 / 资料卡显示的名字" data-sp-test="character-nickname" aria-label="角色网名" />
          </label>
          <label class="settings-field">
            <span class="settings-field-label">内部ID</span>
            <input v-model="contactDraft.id" class="settings-input" type="text" placeholder="内部标识，例如 contact-123" data-sp-test="character-id" aria-label="角色内部ID" />
            <span class="settings-field-hint">仅本机使用；留空时保留原值，不能与其它角色重复。</span>
          </label>
          <label class="settings-field">
            <span class="settings-field-label">邮箱</span>
            <input v-model="contactDraft.email" class="settings-input" type="text" placeholder="角色邮箱" data-sp-test="character-email" aria-label="角色邮箱" />
          </label>

          <div v-for="field in CONTACT_BG_FIELDS" :key="field.key" class="settings-field">
            <label class="settings-field">
              <span class="settings-field-label">{{ field.label }}</span>
              <input
                v-model="contactDraft[field.key]"
                class="settings-input"
                type="text"
                placeholder="图片链接（可留空）"
                :data-sp-test="field.hook"
                :aria-label="field.label"
              />
            </label>
            <div v-if="backgrounds.length > 0" class="settings-picker-grid" :aria-label="field.label + '：从背景库选择'">
              <button
                v-for="(url, index) in backgrounds"
                :key="field.key + '-bg-' + index"
                type="button"
                class="settings-picker"
                :class="{ 'settings-picker--active': contactDraft[field.key] === url }"
                :title="'使用背景 ' + (index + 1)"
                :aria-label="'使用背景 ' + (index + 1)"
                data-sp-test="character-bg-option"
                :data-field="field.key"
                :data-url="url"
                @click="contactDraft[field.key] = url"
              >
                <img :src="url" alt="" loading="lazy" draggable="false" />
              </button>
            </div>
          </div>

          <label class="settings-field">
            <span class="settings-field-label">线上聊天风格</span>
            <textarea
              v-model="contactDraft.onlineStyle"
              class="settings-input settings-textarea"
              rows="3"
              placeholder="描述该角色的线上聊天风格..."
              data-sp-test="character-online-style"
              aria-label="线上聊天风格"
            ></textarea>
          </label>
        </div>

        <div class="settings-actions settings-actions--split">
          <button
            type="button"
            class="settings-btn settings-btn--sm"
            :class="pendingDelete === 'contact' ? 'settings-btn--danger' : 'settings-btn--ghost'"
            data-sp-test="character-delete"
            @click="requestDeleteContact"
          >{{ pendingDelete === 'contact' ? '确认删除角色' : '删除角色' }}</button>
          <span class="settings-spacer"></span>
          <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="characters-save" @click="saveCharacters">保存到角色卡</button>
          <button type="button" class="settings-btn" data-sp-test="character-save" @click="saveContact">保存角色</button>
        </div>
        <p class="settings-tip">编辑内容先保存在草稿里；点「保存角色」后写回 <code>profile.contacts</code> 并保存。改名会同步群聊里的重要人物姓名。</p>
      </template>

      <!-- ============================== 群聊编辑 ============================== -->
      <template v-else-if="view === 'group' && groupDraft">
        <div class="settings-editor-head">
          <button type="button" class="settings-btn settings-btn--sm settings-btn--ghost" data-sp-test="group-back" @click="backToList">‹ 返回列表</button>
          <span class="settings-role">群聊</span>
        </div>

        <div class="settings-card settings-form">
          <div class="settings-field">
            <span class="settings-field-label">群头像</span>
            <div class="settings-avatar-row">
              <span class="settings-avatar-preview settings-avatar-preview--round">
                <img v-if="groupDraft.avatar" :src="groupDraft.avatar" alt="群头像预览" draggable="false" />
                <span v-else aria-hidden="true">{{ initialOf(groupDraft.name) }}</span>
              </span>
              <input
                v-model="groupDraft.avatar"
                class="settings-input"
                type="text"
                placeholder="群头像图片链接（可留空）"
                data-sp-test="group-avatar"
                aria-label="群头像"
              />
            </div>
            <div v-if="avatars.length > 0" class="settings-picker-grid" aria-label="从随机头像库选择">
              <button
                v-for="(url, index) in avatars"
                :key="'gav-' + index"
                type="button"
                class="settings-picker"
                :class="{ 'settings-picker--active': groupDraft.avatar === url }"
                :title="'使用随机头像 ' + (index + 1)"
                :aria-label="'使用随机头像 ' + (index + 1)"
                data-sp-test="group-avatar-option"
                :data-url="url"
                @click="groupDraft.avatar = url"
              >
                <img :src="url" alt="" loading="lazy" draggable="false" />
              </button>
            </div>
          </div>

          <label class="settings-field">
            <span class="settings-field-label">群聊名称</span>
            <input v-model="groupDraft.name" class="settings-input" type="text" placeholder="群聊名称" data-sp-test="group-name" aria-label="群聊名称" />
            <span class="settings-field-hint">群名用于消息归属；不能为空，也不能与其它群聊重名。</span>
          </label>

          <div class="settings-field">
            <span class="settings-field-label">重要人物（用户固定第一，点选切换）</span>
            <div class="settings-member-list" data-sp-test="group-main-members">
              <label
                v-for="member in groupDraft.candidates"
                :key="member"
                class="settings-member"
                :class="{
                  'settings-member--active': groupDraft.mainMembers.includes(member),
                  'settings-member--locked': member === groupDraft.userMember,
                }"
              >
                <input
                  type="checkbox"
                  :checked="groupDraft.mainMembers.includes(member)"
                  :disabled="member === groupDraft.userMember"
                  data-sp-test="group-main-member"
                  :data-member="member"
                  :aria-label="'重要人物：' + member"
                  @change="toggleMainMember(member)"
                />
                <span>{{ member }}{{ member === groupDraft.userMember ? '（用户）' : '' }}</span>
              </label>
            </div>
            <span class="settings-field-hint">
              用户固定排第一且不可取消；勾选联系人加入重要人物。用户姓名若为 {{ userToken }} 会原样保留。
            </span>
          </div>

          <label class="settings-field">
            <span class="settings-field-label">其他成员</span>
            <input
              v-model="groupDraft.otherMembers"
              class="settings-input"
              type="text"
              placeholder="如：群里的其他同学和老师"
              data-sp-test="group-other-members"
              aria-label="其他成员"
            />
          </label>

          <label class="settings-field">
            <span class="settings-field-label">群聊简介</span>
            <textarea
              v-model="groupDraft.description"
              class="settings-input settings-textarea"
              rows="3"
              placeholder="群聊简介..."
              data-sp-test="group-description"
              aria-label="群聊简介"
            ></textarea>
          </label>

          <div class="settings-field">
            <label class="settings-field">
              <span class="settings-field-label">聊天背景</span>
              <input
                v-model="groupDraft.chatBg"
                class="settings-input"
                type="text"
                placeholder="图片链接（可留空）"
                data-sp-test="group-chat-bg"
                aria-label="群聊聊天背景"
              />
            </label>
            <div v-if="backgrounds.length > 0" class="settings-picker-grid" aria-label="从背景库选择">
              <button
                v-for="(url, index) in backgrounds"
                :key="'gbg-' + index"
                type="button"
                class="settings-picker"
                :class="{ 'settings-picker--active': groupDraft.chatBg === url }"
                :title="'使用背景 ' + (index + 1)"
                :aria-label="'使用背景 ' + (index + 1)"
                data-sp-test="group-bg-option"
                :data-url="url"
                @click="groupDraft.chatBg = url"
              >
                <img :src="url" alt="" loading="lazy" draggable="false" />
              </button>
            </div>
          </div>
        </div>

        <div class="settings-actions settings-actions--split">
          <button
            type="button"
            class="settings-btn settings-btn--sm"
            :class="pendingDelete === 'group' ? 'settings-btn--danger' : 'settings-btn--ghost'"
            data-sp-test="group-delete"
            @click="requestDeleteGroup"
          >{{ pendingDelete === 'group' ? '确认删除群聊' : '删除群聊' }}</button>
          <span class="settings-spacer"></span>
          <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="characters-save" @click="saveCharacters">保存到角色卡</button>
          <button type="button" class="settings-btn" data-sp-test="group-save" @click="saveGroup">保存群聊</button>
        </div>
        <p class="settings-tip">重要人物会以姓名数组保存（用户固定第一）；其他成员以自由文本保存。点「保存群聊」写回 <code>profile.groups</code>。</p>
      </template>
    </template>

    <p v-else class="settings-empty-line" data-sp-test="characters-state-empty">
      还没有读取到角色卡状态，请先进入一张角色卡后再打开设置。
    </p>
  </section>
</template>

<style scoped>
.settings-page { display: flex; flex-direction: column; gap: 10px; }
.settings-notice {
  padding: 8px 11px;
  border-radius: 11px;
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  font-size: 11px;
  line-height: 1.55;
  color: #047857;
  overflow-wrap: anywhere;
}
.settings-notice--error { background: #fef2f2; border-color: #fecaca; color: #b91c1c; }
.settings-toolbar { display: flex; gap: 7px; flex-wrap: wrap; }
.settings-list { display: flex; flex-direction: column; gap: 6px; }
.settings-list-row {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  box-sizing: border-box;
  padding: 8px 10px;
  border: 1px solid #eef2f7;
  border-radius: 12px;
  background: #fff;
  cursor: pointer;
  font-family: inherit;
  color: inherit;
  text-align: left;
}
.settings-list-row:hover { border-color: #c7d2fe; background: #fafbff; }
.settings-editor-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.settings-card.settings-form { display: flex; flex-direction: column; gap: 10px; }
.settings-form .settings-field { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.settings-field-label { font-size: 10.5px; font-weight: 700; color: #64748b; }
.settings-field-hint { font-size: 10.5px; line-height: 1.55; color: #94a3b8; }
.settings-input {
  width: 100%;
  box-sizing: border-box;
  padding: 7px 10px;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
  background: #f8fafc;
  color: #0f172a;
  font-size: 12.5px;
  line-height: 1.5;
  outline: none;
  font-family: inherit;
}
.settings-textarea { resize: vertical; }
.settings-actions { display: flex; gap: 7px; justify-content: flex-end; align-items: center; flex-wrap: wrap; }
.settings-actions--split { justify-content: flex-start; }
.settings-spacer { flex: 1 1 auto; }
.settings-btn {
  padding: 7px 16px;
  border-radius: 10px;
  border: none;
  background: #6366f1;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.6;
  cursor: pointer;
  font-family: inherit;
}
.settings-btn--ghost { border: 1px solid #e2e8f0; background: #fff; color: #64748b; }
.settings-btn--sm { padding: 4px 10px; border-radius: 8px; font-size: 10.5px; line-height: 1.6; }
.settings-btn--danger { background: #ef4444; color: #fff; }
.settings-mini-avatar {
  flex: 0 0 auto;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  overflow: hidden;
  background: #eef2ff;
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}
.settings-mini-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
.settings-contact-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.settings-contact-name { font-size: 12.5px; font-weight: 700; color: #0f172a; overflow-wrap: anywhere; }
.settings-contact-sub { font-size: 10.5px; color: #94a3b8; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.settings-role {
  flex: 0 0 auto;
  padding: 1px 7px;
  border-radius: 999px;
  background: #eef2ff;
  color: #4f6ef0;
  font-size: 10px;
  font-weight: 700;
  line-height: 1.6;
  white-space: nowrap;
}
.settings-row-chevron { flex: 0 0 auto; color: #94a3b8; font-size: 16px; line-height: 1; }
.settings-avatar-row { display: flex; align-items: center; gap: 8px; }
.settings-avatar-preview {
  flex: 0 0 auto;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  overflow: hidden;
  background: #eef2ff;
  color: #818cf8;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 700;
}
.settings-avatar-preview--round { border-radius: 50%; }
.settings-avatar-preview img { width: 100%; height: 100%; object-fit: cover; display: block; }
.settings-picker-grid { display: flex; flex-wrap: wrap; gap: 6px; }
.settings-picker {
  width: 38px;
  height: 38px;
  padding: 0;
  border: 2px solid transparent;
  border-radius: 9px;
  overflow: hidden;
  background: #eef2ff;
  cursor: pointer;
}
.settings-picker--active { border-color: #6366f1; }
.settings-picker img { width: 100%; height: 100%; object-fit: cover; display: block; }
.settings-member-list { display: flex; flex-wrap: wrap; gap: 6px; }
.settings-member {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border: 1px solid #e2e8f0;
  border-radius: 999px;
  background: #fff;
  font-size: 11px;
  line-height: 1.6;
  color: #475569;
  cursor: pointer;
}
.settings-member--active { border-color: #6366f1; background: #eef2ff; color: #4338ca; }
.settings-member--locked { cursor: default; }
.settings-member input { margin: 0; }
</style>
