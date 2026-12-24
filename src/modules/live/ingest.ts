/**
 * 直播模块的 AI 内容块 ingest（旧 V6.19 `<phone_module type="liveList">` / `type="live"` 兼容）。
 *
 * - 只消费直播相关类型，其它类型返回 false；
 * - 解析后的 data 已由 core/app-content 做过 JSON / YAML 容错；这里继续做字段级容错与坏项忽略；
 * - 幂等：同一个 ctx.blockHash 只处理一次，指纹存 state.appliedHashes（最多 400 条）；
 * - 合并逻辑在 view-model.ts（纯函数），这里只负责类型分派、指纹与写回 `modules.live`；
 * - 保存由 app-content-capture 统一 scheduleSave，这里不直接落盘。
 */
import type { CardState } from '../../core/card-state';
import { getModuleState, setModuleState } from '../../core/card-state';
import { stableContentHash } from '../../core/app-content';
import type { AiContentSource, PhoneAppIngestContext, PhoneAppSourceScope } from '../types';
import {
  LIVE_APPLIED_HASH_LIMIT,
  looksLikeLiveDetailData,
  looksLikeLiveListData,
  mergeLiveDetailData,
  mergeLiveListData,
  normalizeLiveState,
  resetLiveSource as resetLiveSourceInState,
  type LiveState,
} from './view-model';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** 宽松类型归一化：liveList / livelist / live_list / live-list 都算列表；live / liveRoom / liveDetail 算详情。 */
function compactType(type: unknown): string {
  return String(type ?? '').trim().toLowerCase().replace(/[\s_-]+/g, '');
}

function readPayload(data: unknown): UnknownRecord {
  return isRecord(data) ? data : {};
}

function resolveTimestamp(context: PhoneAppIngestContext | undefined): number {
  const stamp = context?.timestamp;
  return typeof stamp === 'number' && Number.isFinite(stamp) && stamp > 0 ? stamp : Date.now();
}

/**
 * 消费一条直播内容块。
 *
 * @param state   角色卡状态（读写 state.modules.live）
 * @param data    解析后的载荷 `{rooms:[...]}`（liveList）或 `{streamer, roomTitle, contents, ...}`（live）
 * @param context 来源上下文，blockHash 用于幂等
 * @returns 属于直播模块并已消费返回 true；其它类型返回 false
 */
export function ingestLive(
  state: CardState,
  data: Record<string, unknown>,
  context: PhoneAppIngestContext,
): boolean {
  if (!state || typeof state !== 'object') return false;
  const typeKey = compactType(context?.type);
  const isList = typeKey === 'livelist' || typeKey === 'liveroomlist' || typeKey === 'livestreamlist';
  const isDetail = typeKey === 'live' || typeKey === 'liveroom' || typeKey === 'livedetail' || typeKey === 'livestream';
  if (!isList && !isDetail) return false;

  const payload = readPayload(data);
  const current: LiveState = normalizeLiveState(getModuleState<unknown>(state, 'live', undefined));

  const contextHash = typeof context?.blockHash === 'string' ? context.blockHash.trim() : '';
  let hash = contextHash;
  if (!hash) {
    try {
      hash = stableContentHash(JSON.stringify(payload));
    } catch {
      hash = stableContentHash(String(context?.type ?? 'live'));
    }
  }
  // 幂等：同一块重复回扫 / 同一内容换楼层重复出现时不再重复应用。
  if (hash && current.appliedHashes.includes(hash)) return true;

  const now = resolveTimestamp(context);
  // 来源只信 ingest 上下文（chatId / floor / blockHash），不采信 AI payload 自带的 origin / source。
  const source: AiContentSource = {
    chatId: typeof context.chatId === 'string' ? context.chatId : '',
    floor: typeof context.floor === 'number' && Number.isFinite(context.floor) ? Math.trunc(context.floor) : null,
    blockHash: hash,
  };
  // `type="live"` 但数据其实是 `{rooms:[...]}` 的旧格式：按直播广场列表处理，尽量不让旧数据落空。
  const asList = isList || (looksLikeLiveListData(payload) && !looksLikeLiveDetailData(payload));
  const merged = asList
    ? mergeLiveListData(current, payload, now, source)
    : mergeLiveDetailData(current, payload, now, source);

  const appliedHashes = [...merged.appliedHashes.filter(item => item !== hash), hash].slice(-LIVE_APPLIED_HASH_LIMIT);
  const next: LiveState = { ...merged, appliedHashes, updatedAt: merged.updatedAt };
  setModuleState(state, 'live', next);
  return true;
}

/**
 * 同楼层重新生成 / 编辑时撤销上一版本写入的 AI 直播数据（由 app-content-capture 统一调用）。
 * 只处理带同来源标记的数据；appliedHashes 由捕获器统一清理，这里不碰。
 */
export function resetLiveSource(state: CardState, scope: PhoneAppSourceScope): void {
  if (!state || typeof state !== 'object' || !scope || typeof scope.chatId !== 'string' || typeof scope.floor !== 'number') return;
  const raw = getModuleState<unknown>(state, 'live', undefined);
  if (!isRecord(raw)) return;
  const current = normalizeLiveState(raw);
  const next = resetLiveSourceInState(current, scope);
  if (next !== current) setModuleState(state, 'live', next);
}

export default ingestLive;
