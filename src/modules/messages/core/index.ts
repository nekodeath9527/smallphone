/**
 * 小手机 2 · 消息核心（纯 TypeScript，无 Vue / DOM / 酒馆 API 依赖）
 *
 * 后续 UI / 存储层只从这里导入：
 * - 消息编号：encodeMessageId / decodeMessageId / isValidMessageId
 * - 文本解析：parsePhoneMessages / parsePhoneMessageBlocks
 * - 文本格式化：formatPhoneMessages
 *
 * 用法示例：
 *   const id = encodeMessageId('2025-09-05 21:34:00', 1, 1);
 *   // → '000125090521340001'
 *   const decoded = decodeMessageId(id); // 无效编号返回 null；encode 非法入参抛 MessageIdError
 *   const messages = parsePhoneMessages(aiText); // 普通正文忽略，无效行跳过（可用 onIssue 查看）
 *   const text = formatPhoneMessages(messages); // parse(format(messages)) 可还原核心字段
 */
export {
  MESSAGE_ID_LENGTH,
  MESSAGE_ID_FLOOR_HEX_LENGTH,
  MESSAGE_ID_TIME_LENGTH,
  MESSAGE_ID_ROLE_HEX_LENGTH,
  MIN_FLOOR,
  MAX_FLOOR,
  MIN_ROLE_CODE,
  MAX_ROLE_CODE,
  SELF_ROLE_CODE,
  MESSAGE_ID_YEAR_BASE,
  MESSAGE_ID_YEAR_MAX,
  MessageIdError,
  encodeMessageId,
  decodeMessageId,
  isValidMessageId,
} from './message-id';
export type { EncodeMessageIdInput, DecodedMessageId, MessageIdDateInput } from './message-id';

export { parsePhoneMessages, parsePhoneMessageBlocks } from './parser';
export type {
  ParsePhoneMessagesOptions,
  ParsedPhoneMessage,
  ParsedPhoneMessageBlock,
  PhoneMessageParseIssue,
  PhoneMessageParseIssueCode,
} from './parser';

export { formatPhoneMessages, MessageFormatError } from './formatter';
export type { FormattablePhoneMessage } from './formatter';

export { deriveMessageIds } from './derive-ids';
export type { DeriveIdsOptions, DeriveIdsResult, DerivedMessageId } from './derive-ids';

export {
  MAX_MEDIA_URL_LENGTH,
  MAX_VOICE_DURATION_SEC,
  MAX_IMAGE_DESCRIPTION_CHARS,
  MAX_VOICE_TRANSCRIPT_CHARS,
  isSafeImageUrl,
  isSafeAudioUrl,
  isSafeMediaUrl,
  normalizeVoiceDuration,
  parseMediaBody,
  mediaContentOf,
  resolveMessageMeta,
  composeVoiceMessage,
  composeImageMessage,
} from './media';
export type {
  PhoneMessageType,
  VoiceMedia,
  ImageMedia,
  PhoneMedia,
  ParsedMediaBody,
  ComposeVoiceInput,
  ComposeVoiceResult,
  ComposeImageInput,
  ComposeImageResult,
} from './media';

export {
  MESSAGE_KIND_LABELS,
  MAX_TRANSFER_AMOUNT,
  MAX_KIND_FIELD_CHARS,
  MAX_CALL_SECONDS,
  formatAmount,
  formatDuration,
  parseMessageKind,
  isCenteredKind,
  messageKindLabel,
  composeTransferMessage,
  composeFileMessage,
  composeLocationMessage,
  composeLinkMessage,
} from './message-kinds';
export type {
  PhoneMessageKind,
  ParsedMessageKind,
  ComposeTransferInput,
  ComposeTransferResult,
  ComposeFileInput,
  ComposeLocationInput,
  ComposeLinkInput,
  ComposableKind,
} from './message-kinds';
