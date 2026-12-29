import { displaySettings } from './display-settings';
import { getContext } from '../platform/tavern';

export function storyHour(text: string): Date | undefined {
  let last: Date | undefined;
  for (const match of text.matchAll(/【时间[：:]\s*(20\d\d)-(\d\d)-(\d\d)\s+([01]\d|2[0-3])(?:时|:00)?】/g)) {
    const date = new Date(+match[1]!, +match[2]!-1, +match[3]!, +match[4]!);
    if (date.getMonth()+1 === +match[2]! && date.getDate() === +match[3]!) last = date;
  }
  return last;
}

export function previousHour(before = Infinity): Date | undefined {
  try {
    const chat = getContext().chat as { mes?: string }[];
    for (let i = Math.min(before, chat.length)-1; i >= 0; i--) {
      const hour = storyHour(chat[i]?.mes ?? '');
      if (hour) return hour;
    }
  } catch { /* 酒馆尚未初始化 */ }
  return undefined;
}

export function phoneNow(): Date {
  return displaySettings.useRealTime ? new Date() : previousHour() ?? new Date(2000,0,1);
}
