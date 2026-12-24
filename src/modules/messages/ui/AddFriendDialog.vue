<script setup lang="ts">
/**
 * 小手机 2 · 「加好友」弹窗（旧版 AddNewFriendModal）
 *
 * 旧版「新朋友」页签里，有私聊记录但不在联系人中的角色可以点「加好友」，
 * 弹窗填头像 / 姓名 / 网名（必填）/ 线上风格，保存后写进 profile.contacts。
 * 这里保持同样的字段与校验；头像从角色卡内置素材里选，没有选就用首字圆。
 */
import { computed, ref } from 'vue';
import { phoneStore } from '../../../app/store';

const props = defineProps<{
  /** 预填网名（新朋友的名字）。 */
  nickname: string;
  /** 已存在的网名列表（用于提示，不阻止用户改）。 */
  existingNames: readonly string[];
}>();

const emit = defineEmits<{
  (event: 'close'): void;
  (event: 'added', payload: { nickname: string; name?: string; avatar?: string; onlineStyle?: string }): void;
}>();

const nameInput = ref(props.nickname);
const nicknameInput = ref(props.nickname);
const onlineStyleInput = ref('');
const avatarInput = ref('');
const error = ref<string | null>(null);

const avatars = computed(() => phoneStore.state?.assets.randomAvatars ?? []);

const duplicate = computed(() =>
  props.existingNames.some(name => name === nicknameInput.value.trim()) ||
  props.existingNames.some(name => name === nameInput.value.trim()),
);

function submit(): void {
  error.value = null;
  const nickname = nicknameInput.value.trim();
  if (nickname === '') {
    error.value = '请填写网名。';
    return;
  }
  if (duplicate.value) {
    error.value = `「${nickname}」已经在联系人里了。`;
    return;
  }
  emit('added', {
    nickname,
    name: nameInput.value.trim(),
    avatar: avatarInput.value.trim(),
    onlineStyle: onlineStyleInput.value.trim(),
  });
}
</script>

<template>
  <div
    class="sp-friend-dialog"
    data-sp-test="add-friend-dialog"
    role="dialog"
    aria-modal="true"
    aria-label="加好友"
    @click.self="emit('close')"
  >
    <div class="friend-dialog-panel">
      <div class="friend-dialog-head">
        <span class="friend-dialog-title">加好友</span>
        <button
          type="button"
          class="friend-dialog-close"
          data-sp-test="add-friend-close"
          aria-label="关闭"
          title="关闭"
          @click="emit('close')"
        >×</button>
      </div>

      <p class="friend-dialog-hint">把对方加进角色卡联系人之后，下次 AI 写这个人的私聊就能正常出现在消息列表里。</p>

      <label class="friend-dialog-field">
        <span>网名（必填）</span>
        <input
          v-model="nicknameInput"
          type="text"
          maxlength="40"
          data-sp-test="add-friend-nickname"
          placeholder="例如：转校生·阿澈"
          aria-label="网名（必填）"
        />
      </label>

      <label class="friend-dialog-field">
        <span>姓名（可选，空则同网名）</span>
        <input
          v-model="nameInput"
          type="text"
          maxlength="40"
          data-sp-test="add-friend-name"
          placeholder="例如：阿澈"
          aria-label="姓名（可选）"
        />
      </label>

      <label class="friend-dialog-field">
        <span>线上风格（可选）</span>
        <input
          v-model="onlineStyleInput"
          type="text"
          maxlength="80"
          data-sp-test="add-friend-style"
          placeholder="一句话描述对方线上聊天习惯"
          aria-label="线上风格（可选）"
        />
      </label>

      <div class="friend-dialog-field">
        <span>头像（可选，取自角色卡内置素材）</span>
        <div v-if="avatars.length > 0" class="friend-dialog-avatars" data-sp-test="add-friend-avatars">
          <button
            type="button"
            class="friend-dialog-avatar"
            :class="{ 'friend-dialog-avatar--none': avatarInput === '' }"
            data-sp-test="add-friend-avatar-none"
            aria-label="不使用头像（显示首字）"
            title="不使用头像（显示首字）"
            @click="avatarInput = ''"
          >字</button>
          <button
            v-for="(url, index) in avatars"
            :key="url + index"
            type="button"
            class="friend-dialog-avatar"
            :class="{ 'friend-dialog-avatar--on': avatarInput === url }"
            data-sp-test="add-friend-avatar"
            :aria-label="'使用第 ' + (index + 1) + ' 张头像'"
            @click="avatarInput = url"
          >
            <img :src="url" alt="" loading="lazy" draggable="false" />
          </button>
        </div>
        <p v-else class="friend-dialog-empty">角色卡里还没有内置头像素材；不选头像就用首字圆。</p>
      </div>

      <p v-if="error" class="friend-dialog-error" data-sp-test="add-friend-error" role="alert">⚠️ {{ error }}</p>

      <div class="friend-dialog-actions">
        <button type="button" class="friend-dialog-cancel" data-sp-test="add-friend-cancel" @click="emit('close')">取消</button>
        <button type="button" class="friend-dialog-ok" data-sp-test="add-friend-save" @click="submit">加好友</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sp-friend-dialog {
  position: fixed;
  inset: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(15, 23, 42, 0.42);
}
.friend-dialog-panel {
  display: flex;
  flex-direction: column;
  gap: 9px;
  width: 100%;
  max-width: 322px;
  max-height: 88%;
  overflow-y: auto;
  padding: 15px 16px;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 12px 34px rgba(15, 23, 42, 0.28);
}
.friend-dialog-head { display: flex; align-items: center; gap: 8px; }
.friend-dialog-title { font-size: 14px; font-weight: 700; color: #0f172a; }
.friend-dialog-close {
  margin-left: auto;
  flex: 0 0 auto;
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  border-radius: 8px;
  background: #f1f5f9;
  color: #64748b;
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
}
.friend-dialog-hint { margin: 0; font-size: 10.5px; line-height: 1.55; color: #94a3b8; }
.friend-dialog-field { display: flex; flex-direction: column; gap: 3px; }
.friend-dialog-field > span { font-size: 10.5px; font-weight: 600; color: #64748b; }
.friend-dialog-field input {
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
.friend-dialog-field input:focus { border-color: #94a3f5; background: #fff; }
.friend-dialog-avatars { display: flex; flex-wrap: wrap; gap: 6px; }
.friend-dialog-avatar {
  flex: 0 0 auto;
  width: 34px;
  height: 34px;
  padding: 0;
  overflow: hidden;
  border: 2px solid transparent;
  border-radius: 10px;
  background: #eef2ff;
  color: #4f6ef0;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.friend-dialog-avatar img { display: block; width: 100%; height: 100%; object-fit: cover; }
.friend-dialog-avatar--on { border-color: #6366f1; }
.friend-dialog-avatar--none { border-color: #cbd5e1; }
.friend-dialog-empty { margin: 0; font-size: 10.5px; line-height: 1.55; color: #94a3b8; }
.friend-dialog-error {
  margin: 0;
  padding: 5px 9px;
  border-radius: 9px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  font-size: 10.5px;
  line-height: 1.55;
  color: #b91c1c;
}
.friend-dialog-actions { display: flex; gap: 7px; }
.friend-dialog-cancel,
.friend-dialog-ok {
  flex: 1 1 0;
  padding: 8px 12px;
  border-radius: 10px;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  font-family: inherit;
}
.friend-dialog-cancel { border: 1px solid #e2e8f0; background: #fff; color: #64748b; }
.friend-dialog-ok { border: none; background: #6366f1; color: #fff; }
</style>
