declare const SillyTavern: any;
declare const eventSource: any;
declare const event_types: Record<string, string>;
declare const getRequestHeaders: () => Record<string, string>;

declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, any>;
  export default component;
}

declare module '*?inline' {
  const content: string;
  export default content;
}
