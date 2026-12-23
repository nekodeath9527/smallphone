import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue';

/** 每秒更新的“当前时间”，供手机状态栏显示 HH:mm。 */
export function useClock(): Ref<Date> {
  const now = ref(new Date());
  let timer: ReturnType<typeof setInterval> | null = null;

  onMounted(() => {
    now.value = new Date();
    timer = setInterval(() => {
      now.value = new Date();
    }, 1000);
  });

  onBeforeUnmount(() => {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  });

  return now;
}

/** 格式化为 HH:mm（本地墙上时间）。 */
export function formatClock(date: Date): string {
  const pad = (value: number): string => String(value).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
