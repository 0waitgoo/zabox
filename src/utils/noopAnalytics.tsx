/**
 * 扩展构建用的 @vercel/analytics/react 空壳（2026-11-30 Chrome 商店驳回 Blue Argon）：
 * 扩展包不允许含远程托管代码，Vercel Analytics 会在产物里引用
 * https://va.vercel-scripts.com/v1/script.debug.js，故扩展构建在
 * vite.config.ext.ts 里把 '@vercel/analytics/react' alias 到本模块；
 * 网站版 vite.config.ts 不用此 alias，照常用真统计。本组件渲染 null。
 */
export function Analytics(): null {
  return null;
}
