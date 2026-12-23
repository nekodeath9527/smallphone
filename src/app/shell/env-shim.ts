/**
 * 浏览器环境里的 `process.env.NODE_ENV` 兜底。
 *
 * 本项目用 Vite 的 library 模式打包成单文件扩展；library 模式默认不会把 Vue
 * 运行时里的 `process.env.NODE_ENV` 静态替换掉（它把该判断留给库的使用者），
 * 而酒馆页面没有 Node 的 `process` 全局，Vue 模块一求值就会抛
 * `ReferenceError: process is not defined`。
 *
 * 入口 index.ts 把这个模块放在所有 import 之前（包括 vue），这样它会在 Vue
 * 运行时模块求值之前执行，补上一个最小的 production shim。
 * 如果以后 vite.config.ts 里加了
 *   define: { 'process.env.NODE_ENV': JSON.stringify('production') }
 * 本模块就会变成无害的兜底（静态替换后不再依赖它）。
 */
interface ProcessLike {
  env?: Record<string, string | undefined>;
}

const scope = globalThis as unknown as { process?: ProcessLike };

if (typeof scope.process === 'undefined') {
  scope.process = { env: { NODE_ENV: 'production' } };
} else if (scope.process.env === undefined) {
  scope.process.env = { NODE_ENV: 'production' };
} else if (scope.process.env.NODE_ENV === undefined) {
  scope.process.env.NODE_ENV = 'production';
}

export {};
