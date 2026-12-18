import React, { useEffect, useRef, useState } from 'react';
import { openUrl } from '@tauri-apps/plugin-opener';
import { useLang } from '../../i18n/useLang';
import { isTauri } from './planWindow';
import { captureShortcut, shortcutLabel } from './desktopShortcut';
import {
  AI_PROVIDER_DEFAULTS,
  loadAiConfig,
  saveAiConfig,
  type AiConfig,
  type AiProvider,
} from './planAiConfig';
import type { PlanTheme } from '../../plan-app';
import { isHttpsAiUrl } from '../../services/aiUrl';

/**
 * 桌面计划应用的设置页（第 4 轮）：外观与 AI 接口聚合在这里，标题栏只留一个设置按钮。
 * - 外观：暗夜 / 白天切换（存 zabox-plan-theme）+ 透明度滑杆（存 zabox-plan-opacity，
 *   只改窗口底色透明度，字体保持不透明——底色由 plan-app 的根背景层承载）。
 * - AI 接口：DeepSeek / OpenAI / 自定义三档（地址与模型可改、口令密码框）。
 *   口令只存本机 localStorage（zabox-plan-ai-config），绝不进 store、不参与 GitHub 同步。
 *   AI 整理直接调这里配的 chat completions 接口，不走网站 /api。
 */
export default function PlanSettings({
  theme,
  onThemeChange,
  customColor,
  onCustomColorChange,
  minimizeOnClose,
  onMinimizeOnCloseChange,
  shortcutEnabled,
  shortcutBusy,
  shortcutError,
  shortcutBinding,
  shortcutRecording,
  onShortcutRecordingChange,
  onShortcutBindingChange,
  onShortcutEnabledChange,
  opacity,
  onOpacityChange,
  onBack,
}: {
  theme: PlanTheme;
  onThemeChange: (t: PlanTheme) => void;
  customColor: string | null;
  onCustomColorChange: (color: string) => void;
  minimizeOnClose: boolean;
  onMinimizeOnCloseChange: (value: boolean) => void;
  shortcutEnabled: boolean;
  shortcutBusy: boolean;
  shortcutError: string | null;
  shortcutBinding: string;
  shortcutRecording: boolean;
  onShortcutRecordingChange: (recording: boolean) => void;
  onShortcutBindingChange: (value: string) => void;
  onShortcutEnabledChange: (enabled: boolean) => void;
  opacity: number;
  onOpacityChange: (v: number) => void;
  onBack: () => void;
}) {
  const shortcutButton = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (shortcutRecording) shortcutButton.current?.focus(); }, [shortcutRecording]);
  const { t } = useLang();
  const [cfg, setCfg] = useState<AiConfig>(loadAiConfig);
  const [saved, setSaved] = useState(false);
  const [aiUrlError, setAiUrlError] = useState(false);
  const [websiteError, setWebsiteError] = useState(false);
  const light = theme === 'light';

  const faint = light ? 'text-zinc-500' : 'text-white/45';
  const inactiveAppearanceButton = light
    ? 'bg-black/[0.06] hover:bg-black/10 text-zinc-800'
    : 'bg-white/10 hover:bg-white/[0.18] text-white';
  const inputCls = light
    ? 'w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-indigo-400'
    : 'w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-indigo-400';
  const sectionTitle = `text-sm font-medium ${light ? 'text-zinc-900' : 'text-white/90'}`;

  const changeProvider = (p: AiProvider) => {
    if (p === 'custom') {
      setCfg((c) => ({ ...c, provider: p }));
    } else {
      setCfg((c) => ({
        ...c,
        provider: p,
        baseUrl: AI_PROVIDER_DEFAULTS[p].baseUrl,
        model: AI_PROVIDER_DEFAULTS[p].model,
      }));
    }
    setSaved(false);
  };

  const save = () => {
    if (cfg.baseUrl.trim() && !isHttpsAiUrl(cfg.baseUrl)) {
      setSaved(false);
      setAiUrlError(true);
      return;
    }
    setAiUrlError(false);
    setSaved(saveAiConfig({ ...cfg, baseUrl: cfg.baseUrl.trim(), model: cfg.model.trim() }));
  };

  return (
    <div className="flex flex-col gap-6 px-1 py-1">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
            light
              ? 'bg-black/[0.06] hover:bg-black/10 text-zinc-800'
              : 'bg-white/10 hover:bg-white/[0.18] text-white'
          }`}
        >
          ← {t('plan.back')}
        </button>
        <h2 className={`text-base font-medium ${light ? 'text-zinc-900' : 'text-white'}`}>{t('plan.settingsTitle')}</h2>
      </div>

      {/* 外观 */}
      <section className="flex flex-col gap-3">
        <h3 className={sectionTitle}>{t('plan.appearance')}</h3>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => onThemeChange('dark')}
            aria-pressed={!customColor && !light}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              !customColor && !light
                ? 'bg-indigo-500 text-white'
                : inactiveAppearanceButton
            }`}
          >
            ☾ {t('plan.themeDark')}
          </button>
          <button
            type="button"
            onClick={() => onThemeChange('light')}
            aria-pressed={!customColor && light}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              !customColor && light
                ? 'bg-indigo-500 text-white'
                : inactiveAppearanceButton
            }`}
          >
            ☀ {t('plan.themeLight')}
          </button>
          <label className={`relative flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer focus-within:ring-2 focus-within:ring-indigo-400 ${
            customColor ? 'bg-indigo-500 text-white'
              : light ? 'bg-black/[0.06] hover:bg-black/10 text-zinc-800'
                : 'bg-white/10 hover:bg-white/[0.18] text-white'
          }`}>
            <span className="w-3.5 h-3.5 rounded-sm border border-current/30"
              style={{ backgroundColor: customColor ?? (light ? '#f2f2f5' : '#17171d') }} />
            {t('plan.customBg')}
            <input type="color" aria-label={t('plan.customBgAria')}
              value={customColor ?? (light ? '#f2f2f5' : '#17171d')}
              onChange={(event) => onCustomColorChange(event.target.value)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
          </label>
        </div>
        <label className={`flex items-center gap-3 text-xs ${faint}`}>
          <span className="shrink-0">{t('plan.bgOpacity')}</span>
          <input
            type="range"
            min={50}
            max={100}
            value={opacity}
            onChange={(e) => onOpacityChange(Number(e.target.value))}
            className="flex-1 accent-indigo-400"
          />
          <span className="tabular-nums w-8 shrink-0">{opacity}%</span>
        </label>
        <p className={`text-[11px] ${faint}`}>{t('plan.opacityNote')}</p>
      </section>

      <section className="flex flex-col gap-3">
        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <span className={`text-xs ${light ? 'text-zinc-900' : 'text-white/90'}`}>{t('plan.trayOnClose')}</span>
          <input type="checkbox" role="switch" aria-label={t('plan.trayOnClose')}
            checked={minimizeOnClose}
            onChange={(event) => onMinimizeOnCloseChange(event.target.checked)}
            className="peer sr-only" />
          <span aria-hidden="true" className="relative w-9 h-5 shrink-0 rounded-full bg-zinc-500/40 peer-checked:bg-indigo-500 peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-400 after:absolute after:top-0.5 after:left-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4" />
        </label>
        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <span className={`text-xs ${light ? 'text-zinc-900' : 'text-white/90'}`}>{t('plan.shortcutEnable')}</span>
          <input type="checkbox" aria-label={t('plan.shortcutEnableAria')} checked={shortcutEnabled} disabled={shortcutBusy || shortcutRecording}
            onChange={(event) => onShortcutEnabledChange(event.target.checked)}
            className="h-4 w-4 accent-indigo-500 cursor-pointer disabled:opacity-50" />
        </label>
        <button ref={shortcutButton} type="button" aria-label={t('plan.shortcutSetAria')} disabled={shortcutBusy}
          className={`self-start px-3 py-1.5 rounded-lg text-xs ${inactiveAppearanceButton} ${shortcutRecording ? 'ring-2 ring-indigo-400' : ''}`}
          onClick={() => onShortcutRecordingChange(true)}
          onBlur={() => { if (shortcutRecording && !shortcutBusy) onShortcutRecordingChange(false); }}
          onKeyDown={(event) => {
            if (!shortcutRecording) return;
            event.preventDefault(); event.stopPropagation();
            if (event.code === 'Escape') { onShortcutRecordingChange(false); return; }
            const value = captureShortcut(event.nativeEvent);
            if (value) onShortcutBindingChange(value);
          }}>
          {shortcutRecording ? t('plan.shortcutRecording') : shortcutLabel(shortcutBinding)}
        </button>
        {shortcutError && <p role="alert" className={`text-[11px] ${faint}`}>{shortcutError}</p>}
      </section>

      {/* AI 接口 */}
      <section className="flex flex-col gap-3">
        <h3 className={sectionTitle}>{t('plan.aiApiTitle')}</h3>
        <div className="flex items-center gap-2 flex-wrap">
          {(
            [
              ['deepseek', 'DeepSeek'],
              ['openai', 'OpenAI'],
              ['custom', t('plan.providerCustom')],
            ] as [AiProvider, string][]
          ).map(([p, label]) => (
            <button
              key={p}
              type="button"
              onClick={() => changeProvider(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                cfg.provider === p
                  ? 'bg-indigo-500 text-white'
                  : light
                    ? 'bg-black/[0.06] hover:bg-black/10 text-zinc-800'
                    : 'bg-white/10 hover:bg-white/[0.18] text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="flex flex-col gap-1.5">
          <span className={`text-xs ${faint}`}>{t('plan.apiBaseUrl')}</span>
          <input
            type="text"
            value={cfg.baseUrl}
            onChange={(e) => {
              setCfg((c) => ({ ...c, baseUrl: e.target.value }));
              setSaved(false);
              setAiUrlError(false);
            }}
            placeholder="https://api.deepseek.com/v1"
            className={inputCls}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={`text-xs ${faint}`}>{t('plan.apiModel')}</span>
          <input
            type="text"
            value={cfg.model}
            onChange={(e) => {
              setCfg((c) => ({ ...c, model: e.target.value }));
              setSaved(false);
            }}
            placeholder="deepseek-chat"
            className={inputCls}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={`text-xs ${faint}`}>{t('plan.apiKeyLabel')}</span>
          <input
            type="password"
            value={cfg.key}
            autoComplete="off"
            onChange={(e) => {
              setCfg((c) => ({ ...c, key: e.target.value }));
              setSaved(false);
            }}
            placeholder={t('plan.apiKeyPlaceholder')}
            className={inputCls}
          />
        </label>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={save}
            className="shrink-0 px-4 py-1.5 rounded-lg text-xs font-medium bg-indigo-500 hover:bg-indigo-400 text-white transition-colors"
          >
            {t('plan.save')}
          </button>
          {saved && <span className="text-xs text-emerald-500">{t('plan.savedLocal')}</span>}
          {aiUrlError && <span className="text-xs text-red-500">{t('ai.httpsOnly')}</span>}
        </div>
      </section>
      <section className="flex flex-col gap-3">
        <h3 className={sectionTitle}>{t('plan.about')}</h3>
        <div className="flex items-center gap-2">
          <img data-plan-logo src="logo-bw.png" alt="" className="logo-bw-on-dark h-6 w-auto shrink-0" /><img data-plan-logo src="logo-bw-dark.png" alt="" className="logo-bw-on-light h-6 w-auto shrink-0" />
          <span className={sectionTitle}>{t('plan.appName')}</span>
        </div>
        <p className={`text-xs ${faint}`}>
          {t('plan.websiteLabel')}<a href="https://zahe.hiitun.top/" target="_blank" rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-indigo-400"
            onClick={(event) => {
              if (!isTauri()) return;
              event.preventDefault();
              setWebsiteError(false);
              void openUrl('https://zahe.hiitun.top/').catch(() => setWebsiteError(true));
            }}>https://zahe.hiitun.top/</a>
        </p>
        {websiteError && <p role="alert" className={`text-xs ${faint}`}>{t('plan.websiteError')}</p>}
      </section>
    </div>
  );
}
