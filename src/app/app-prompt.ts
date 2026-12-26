/**
 * 小手机 2 · 手机 App 内容块提示词（V0.2：phone_ 前缀标签协议）
 *
 * V0.2 起两个 setExtensionPrompt key 已退役（§4.7）——世界书条目「小手机2数据」是唯一注入点；
 * 这里的固定说明保留给「提示词」页预览 / 手动复制，内容与新标签协议保持一致：
 * 标签名 = phone_ 前缀 + 模块名，块内为 JSON（AI 不写 type 属性）。
 */
import { watch, type WatchStopHandle } from 'vue';
import { phoneStore } from './store';
import { getContext, isTavernAvailable, onTavernEvent, type TavernUnsubscribe } from '../platform/tavern';
import { isPromptInjectionEnabled, resolveSetExtensionPrompt } from '../modules/prompts/inject';

export const PHONE_APPS_PROMPT_KEY = 'smallphone_apps';
export const PHONE_APPS_PROMPT_POSITION = 1; // IN_CHAT
export const PHONE_APPS_PROMPT_DEPTH = 5;
export const PHONE_APPS_PROMPT_SCAN = false;
export const PHONE_APPS_PROMPT_ROLE = 0; // SYSTEM

const APP_GUIDE_LINES = [
  '【小手机 · 应用内容块（V0.2 标签协议）】',
  '当剧情里新发生了手机应用内容（论坛/动态/直播/日历/日记/邮箱/浏览器/地图/人物/通话/音乐）时，在回复正文里写一个或多个 phone_ 内容块。没有新内容就不写；只写本次新增，不复述已有内容；不要替代用户发帖/发言或替用户新增日程。',
  '格式：<phone_模块名>一个合法 JSON 对象（不要 Markdown 代码围栏）</phone_模块名>；标签名表达类型，不写 type 属性。',
  '各模块标签与字段（都可省略空字段）：',
  '<phone_forum> {"pinned|nearby|discover|trending":[{"title","author","content","views","likes","comments":[{"name","time","c","reply"?:{"name","time"}}]}]} </phone_forum>',
  '<phone_forum_post> {"title","author","content","views","likes","comments":[…同上]} </phone_forum_post>；<phone_forum_comment> {"title","comments":[{"name","time","c","reply"?}]} </phone_forum_comment>',
  '<phone_dynamic> {"posts":[{"name","content","image"?:{"url","desc"},"likes","comments":[…同上]}]} </phone_dynamic>；<phone_dynamic_home> {"name","signature","followers","following","posts":[…]} </phone_dynamic_home>；<phone_dynamic_reply> {"target":{"name","content"},"comments":[…]} </phone_dynamic_reply>',
  '<phone_live_list> {"rooms":[{"name","title","roomDesc","viewers","likes","followers"}]} </phone_live_list>；<phone_live> {"streamer","roomTitle","roomDesc","viewers","likes","followers","contents":[{"speaker","text"}或字符串数组],"ranking":[{"name","score"}],"barrage":[{"name","text"}],"superchat":[{"name","amount","text"}]} </phone_live>',
  '<phone_calendar> {"events":[{"date":"YYYY-MM-DD","type":"world|major|user|character","title","time"?:"HH:mm","endTime"?,"character"?,"participants"?:[],"content"?,"thought"?,"state"?}]} </phone_calendar>',
  '<phone_diary> {"character":"角色名","date":"YYYY-MM-DD","weather":"晴/8°C","content":"正文","collection":"可选纪念品"} </phone_diary>',
  '<phone_email> {"emails":[{"sender","email","subject","preview","content","time","read":false,"starred":false,"attachment"?}]} </phone_email>',
  '<phone_browser> {"query":"搜索词","results":[{"title","url","source","preview","content"}]} </phone_browser>',
  '<phone_map> {"mapName","locations":[{"name","description","position"?,"subLocations":[字符串],"characters":[{"name","location","status","state"}],"events":[…]}]} </phone_map>（当前全量快照，可更新旧地点）',
  '<phone_plot_characters> {"characters":[{"name","nickname","gender","age","identity","appearance","personality","background","relation"}]} </phone_plot_characters>',
  '<phone_call> {"calls":[{"name","number"?,"time","duration"?:"mm:ss","direction":"incoming|outgoing|missed","summary"?}]} </phone_call>；通话中对白写 {"name","thought"?,"content"}（同一标签）',
  '<phone_music> {"songs":[{"title","artist","url"?,"duration"?:"mm:ss"}]} </phone_music>；<phone_listen_together> {"name","track","thought"?} </phone_listen_together>',
  '规则：除 map 是当前地图全量快照外，每条内容只写本次新增；评论/弹幕每条含 name 和正文 c 或 text；时间用剧情内时间；不要写 JSON 之外的解释；角色名必须是可用私聊对象；同一内容不要重复输出。',
].join('\n');

/** 固定的 App 内容块提示词（不含角色卡数据，长度稳定）。 */
export function buildAppsPrompt(): string {
  return APP_GUIDE_LINES;
}

let stopWatch: WatchStopHandle | null = null;
let eventUnsubscribers: TavernUnsubscribe[] = [];
let lastInjected = '';
let installed = false;

function shouldInject(): boolean {
  return isPromptInjectionEnabled() && phoneStore.state !== null && phoneStore.ready;
}

function writeInjected(): void {
  const setPrompt = resolveSetExtensionPrompt();
  if (!setPrompt) return;
  const next = shouldInject() ? buildAppsPrompt() : '';
  try {
    if (next === '') {
      if (lastInjected === '') return;
      setPrompt(PHONE_APPS_PROMPT_KEY, '', PHONE_APPS_PROMPT_POSITION, PHONE_APPS_PROMPT_DEPTH, PHONE_APPS_PROMPT_SCAN, PHONE_APPS_PROMPT_ROLE);
      lastInjected = '';
      return;
    }
    if (next === lastInjected) return;
    setPrompt(PHONE_APPS_PROMPT_KEY, next, PHONE_APPS_PROMPT_POSITION, PHONE_APPS_PROMPT_DEPTH, PHONE_APPS_PROMPT_SCAN, PHONE_APPS_PROMPT_ROLE);
    lastInjected = next;
  } catch (error) {
    console.warn('[小手机] 刷新应用内容块提示词失败：', error);
  }
}

/** 安装 App 内容块提示注入；幂等，返回清理函数。 */
export function installPhoneAppsPrompt(): () => void {
  disposePhoneAppsPrompt();
  installed = true;
  if (!resolveSetExtensionPrompt()) return disposePhoneAppsPrompt;
  try {
    stopWatch = watch(
      () => [phoneStore.state?.settings?.enabledModules?.prompts, phoneStore.state?.updatedAt, phoneStore.ready] as const,
      () => writeInjected(),
      { flush: 'post' },
    );
  } catch {
    stopWatch = null;
  }
  if (isTavernAvailable()) {
    for (const eventName of ['MESSAGE_RECEIVED', 'GENERATION_ENDED', 'CHARACTER_MESSAGE_RENDERED', 'CHAT_CHANGED']) {
      try {
        eventUnsubscribers.push(onTavernEvent(eventName, () => writeInjected()));
      } catch {
        // 事件源不可用时 watch 仍覆盖主要刷新。
      }
    }
  }
  writeInjected();
  return disposePhoneAppsPrompt;
}

export function refreshPhoneAppsPrompt(): void {
  if (installed) writeInjected();
}

export function disposePhoneAppsPrompt(): void {
  installed = false;
  if (stopWatch) {
    try {
      stopWatch();
    } catch {
      // ignore
    }
  }
  stopWatch = null;
  for (const off of eventUnsubscribers.splice(0)) {
    try {
      off();
    } catch {
      // ignore
    }
  }
  const setPrompt = resolveSetExtensionPrompt();
  if (setPrompt && lastInjected !== '') {
    try {
      setPrompt(PHONE_APPS_PROMPT_KEY, '', PHONE_APPS_PROMPT_POSITION, PHONE_APPS_PROMPT_DEPTH, PHONE_APPS_PROMPT_SCAN, PHONE_APPS_PROMPT_ROLE);
    } catch {
      // ignore
    }
  }
  lastInjected = '';
}

/** 只供测试查看最近一次注入文本。 */
export function getLastInjectedAppsPrompt(): string {
  return lastInjected;
}

export function resetAppsPromptCache(): void {
  lastInjected = '';
}
