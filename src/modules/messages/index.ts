import type { PhoneModule } from '../types';
import MessagesApp from './ui/MessagesApp.vue';

const messagesModule: PhoneModule = {
  id: 'messages',
  title: '消息',
  icon: '💬',
  order: 10,
  component: MessagesApp,
  chrome: 'none',
};

export default messagesModule;

/** 对其它模块公开的消息总账能力（消息管理用它删除记录 / 撤销删除 / 扫描 / 冲突排序）。 */
export {
  MAX_UNDO_RECORDS,
  UNDO_WINDOW_MS,
  MIN_SCAN_FLOORS,
  PEEK_HEADER_PREFIX,
  addNewFriend,
  deleteStoredMessage,
  deleteStoredMessages,
  getPeekUnreadCount,
  getPendingUndo,
  ingestAutoReplyMessages,
  listMessageConflicts,
  listNewFriendCandidates,
  listPeekConversations,
  resolveMessageConflict,
  scanAssistantMessagesForPhone,
  undoLastDeletedMessages,
} from './service';
export type {
  AddNewFriendResult,
  DeleteStoredMessageResult,
  DeleteStoredMessagesResult,
  IngestAutoReplyMessagesOptions,
  IngestAutoReplyMessagesResult,
  NewFriendCandidate,
  PeekConversation,
  UndoDeleteResult,
  UnifiedScanOptions,
  UnifiedScanResult,
  ResolveStoredConflictResult,
} from './service';
export type { ConflictGroup, ConflictSummary } from './core/conflicts';

/** V0.2：用户预发送消息的本机保存（不进总账；其它模块通过公开入口读取，避免深引用内部文件）。 */
export {
  adoptSentUserMessagesForChat,
  buildSentUserMessageBlock,
  getSentUserMessagesForChat,
  getSentUserMessagesForCharacter,
  getSentUserMessagesForConversation,
  removeSentUserMessage,
} from './outgoing-store';
export type { SentUserMessage } from './outgoing-store';
