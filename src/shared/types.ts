export type ConversationKind = 'private' | 'group';

/** 旧版「绘图配置 → 人物提示词」按人物保存的覆盖项（可选字段，旧卡可能没有）。 */
export interface PhoneImageGenOverride {
  traitsOverrideEnabled?: boolean;
  traitsTags?: string;
  traitsNatural?: string;
  referenceImageEnabled?: boolean;
  referenceImage?: string;
  updatedAt?: number;
}

export interface PhoneUser {
  id: string;
  name: string;
  nickname: string;
  avatar: string;
  email?: string;
  bio?: string;
  state?: string;
  phoneBg?: string;
  chatListBg?: string;
  font?: string;
  imageGen?: PhoneImageGenOverride;
}

export interface PhoneContact {
  id: string;
  name: string;
  nickname: string;
  avatar: string;
  email?: string;
  chatBg?: string;
  dynamicBg?: string;
  onlineStyle?: string;
  roleCode: number;
  imageGen?: PhoneImageGenOverride;
}

export interface PhoneGroup {
  id: string;
  name: string;
  avatar: string;
  /** Legacy cards use either a name list or a free-text description (e.g. "3班的其他老师和同学"). */
  mainMembers: string[] | string;
  otherMembers: string[] | string;
  description?: string;
  chatBg?: string;
  roleCode?: number;
}

export interface PhoneMusic {
  url: string;
  artist?: string;
  title?: string;
}

export interface PhoneSticker {
  name: string;
  url: string;
}

export interface PhoneFont {
  name: string;
  url: string;
}

export interface PhoneMap {
  name?: string;
  districts?: unknown[];
  [key: string]: unknown;
}

export interface PhoneAssets {
  backgrounds: string[];
  randomAvatars: string[];
  music: PhoneMusic[];
  fonts: PhoneFont[];
  stickers: PhoneSticker[];
  map: PhoneMap;
}

export interface PhoneProfile {
  user: PhoneUser;
  contacts: PhoneContact[];
  groups: PhoneGroup[];
}

export interface SmallPhoneCardState {
  schemaVersion: 1;
  profile: PhoneProfile;
  assets: PhoneAssets;
  modules: Record<string, unknown>;
  settings: {
    enabledModules: Record<string, boolean>;
  };
  updatedAt: number;
}

export type ModuleId =
  | 'messages'
  | 'forum'
  | 'dynamic'
  | 'map'
  | 'music'
  | 'live'
  | 'camera'
  | 'calendar'
  | 'diary'
  | 'utility'
  | 'message-manager'
  | 'prompts'
  | 'phone'
  | 'email'
  | 'browser'
  | 'settings';
