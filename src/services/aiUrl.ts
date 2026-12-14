import { loadLang, translate } from '../i18n/strings';

/** AI 接口只许 HTTPS（2026-12-14 Chrome 隐私修复）：保存、直连、中转前共用同一校验。 */
export function isHttpsAiUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' && Boolean(url.hostname);
  } catch {
    return false;
  }
}

/** 调用前守门：旧 HTTP 配置明确报错，绝不发出请求。 */
export function assertHttpsAiUrl(value: string): void {
  if (!isHttpsAiUrl(value)) throw new Error(translate(loadLang(), 'ai.httpsOnly'));
}
