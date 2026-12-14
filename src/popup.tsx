/**
 * 扩展添加面板（popup）：在任意网站点扩展图标，把当前网站直接加进悬浮组（名叫 tab 的组），
 * 不让用户选分组；悬浮组没有就新建。与新标签页同 origin（chrome-extension://），
 * 直接读写同一份 localStorage 数据；写完立即按现有 GitHub 同步协议推一次（见 src/popup/addSite.ts）。
 * 面板字段只留：名称（默认当前页标题，可改）、8 色板、图标文字、确定；
 * 下载桌面待办 App 的按钮置顶，顶部保留「打开主页」「打开侧边栏」两个入口。
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Check, Download, Globe, Home, Link2, PanelRightOpen, Type } from 'lucide-react';
import './index.css';
import { LETTER_ICON_COLORS, letterIconDataUri, TAB_GROUP_NAME } from './data/groups';
import {
  buildAddedStore,
  ensureTabGroup,
  isSiteInGroup,
  normalizeSiteUrl,
  pushAddedStore,
  readPopupStore,
  savePopupStore,
  type ReadStoreResult,
} from './popup/addSite';

const HOME_URL = 'https://zahe.hiitun.top/web/';

/** 计划桌面版下载直链：与计划卡头部按钮同一地址（GitHub 滚动 Release「plan-desktop」0.1.9 版；
 * 中文界面走 Gitee 的口径待 Gitee 上有了发行版再接——Gitee 公开核查暂无 zabox 仓库） */
const PLAN_DESKTOP_DOWNLOAD_URL =
  'https://github.com/0waitgoo/zabox/releases/download/plan-desktop/_0.1.9_x64-setup.exe';

/** 色板 = 字母图标同一块 8 色板（与表单选色/自动取色共用）；不选 = 自动配色 */

interface ExtTab {
  url?: string;
  title?: string;
  lastAccessed?: number;
  active?: boolean;
}

interface ChromeApi {
  tabs?: {
    query: (queryInfo: Record<string, unknown>) => Promise<ExtTab[]>;
    create: (props: { url: string }) => Promise<unknown>;
  };
  windows?: { getCurrent: () => Promise<{ id?: number }> };
  sidePanel?: { open: (options: { windowId?: number }) => Promise<void> };
  runtime?: { getURL: (path: string) => string };
}

const getChrome = (): ChromeApi | undefined =>
  (globalThis as unknown as { chrome?: ChromeApi }).chrome;

/** 取当前浏览的网页：当前窗口活动标签优先，否则本窗口最近访问的 http(s) 页（排除扩展/浏览器内页） */
async function getCurrentPage(): Promise<{ url: string; title: string } | null> {
  const c = getChrome();
  if (!c?.tabs?.query) return null;
  try {
    // 先只看当前窗口活动标签；活动页不是网页时，才在本窗口里找最近访问的 http(s) 页。
    // 不再查询其他窗口的标签列表。
    const active = await c.tabs.query({ active: true, currentWindow: true });
    const isPage = (t: ExtTab) =>
      Boolean(t.url && /^https?:\/\//.test(t.url) && !t.url.startsWith('chrome-extension://'));
    const tabs = active.some(isPage) ? active : await c.tabs.query({ currentWindow: true });
    const pages = tabs.filter(isPage);
    if (!pages.length) return null;
    pages.sort((a, b) => (b.lastAccessed ?? 0) - (a.lastAccessed ?? 0) || Number(b.active ?? false) - Number(a.active ?? false));
    const top = pages[0];
    return { url: top.url as string, title: top.title ?? '' };
  } catch {
    return null;
  }
}

const hostOf = (url: string): string => {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
};

const clampIconText = (v: string): string => [...v].slice(0, 2).join('');

function PopupApp() {
  const [store, setStore] = useState<ReadStoreResult | null>(null);
  const [pageUrl, setPageUrl] = useState('');
  const [manualUrl, setManualUrl] = useState(false);
  const [name, setName] = useState('');
  const [nameTouched, setNameTouched] = useState(false);
  const [color, setColor] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const isCustomColor = color !== '' && !LETTER_ICON_COLORS.includes(color);
  const [iconText, setIconText] = useState('');
  /** 输入法组词守卫（与 GroupExpanded.tsx 同款：拼音组词期间不截断，组词结束后再限 2 字；
   * 弹窗之前每击必截，3 个字母以上的拼音一到 2 字就把输入法顶掉——2026-11-15 用户报的 BUG） */
  const iconTextComposing = useRef(false);
  const [status, setStatus] = useState('');
  const [added, setAdded] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loaded = readPopupStore();
    setStore(loaded);
    void getCurrentPage().then((page) => {
      if (page) {
        setPageUrl(page.url);
        setName(page.title.trim() || hostOf(page.url));
      } else {
        setManualUrl(true);
      }
    });
  }, []);

  const tabGroup = store?.status === 'ok' ? store.myGroups.find((g) => g.name === TAB_GROUP_NAME) : undefined;
  const url = pageUrl;
  const urlValid = useMemo(() => {
    try {
      const u = new URL(normalizeSiteUrl(url) || url);
      return u.protocol === 'http:' || u.protocol === 'https:';
    } catch {
      return false;
    }
  }, [url]);
  const duplicate = Boolean(tabGroup && urlValid && isSiteInGroup(tabGroup, url));
  const previewText = iconText.trim() || [...name.trim()][0] || '?';
  const previewSrc = letterIconDataUri(previewText, color || undefined);

  const resetAdded = () => {
    setAdded(false);
    setStatus('');
  };

  const openHome = () => {
    const c = getChrome();
    if (c?.tabs?.create) void c.tabs.create({ url: HOME_URL });
    else window.open(HOME_URL, '_blank');
  };

  const openSidePanel = async () => {
    const c = getChrome();
    try {
      if (c?.sidePanel?.open && c?.windows?.getCurrent) {
        const w = await c.windows.getCurrent();
        await c.sidePanel.open({ windowId: w.id });
        return;
      }
      throw new Error('sidePanel unavailable');
    } catch {
      const extUrl = c?.runtime?.getURL('web/index.html');
      if (c?.tabs?.create && extUrl) void c.tabs.create({ url: extUrl });
      else window.open(extUrl ?? HOME_URL, '_blank');
    }
  };

  const openDesktopDownload = () => {
    const c = getChrome();
    if (c?.tabs?.create) void c.tabs.create({ url: PLAN_DESKTOP_DOWNLOAD_URL });
    else window.open(PLAN_DESKTOP_DOWNLOAD_URL, '_blank');
  };

  const onConfirm = async () => {
    if (store?.status !== 'ok' || !name.trim() || !urlValid || duplicate || saving) return;
    setSaving(true);
    setStatus('正在保存…');
    try {
      const finalUrl = normalizeSiteUrl(url);
      const prepared = ensureTabGroup(store.data);
      const built = buildAddedStore(prepared.data, {
        groupId: prepared.groupId,
        name: name.trim(),
        url: finalUrl,
        iconText: iconText.trim(),
        iconColor: color,
      });
      if (built.status !== 'added') {
        setStatus('这个网站已在悬浮组里了');
        setSaving(false);
        return;
      }
      savePopupStore(built.data);
      setStore(readPopupStore());
      setAdded(true);
      setSaving(false);
      const push = await pushAddedStore(built.data);
      if (push.pushed) setStatus('已添加 · 已同步到 GitHub，网站版刷新后可见');
      else if (push.reason === 'not-configured') setStatus('已添加 · 已存到扩展本机数据（未开 GitHub 同步，网站版暂看不到）');
      else if (push.reason === 'gitee-active') setStatus('已添加 · 已存本机，当前走 Gitee 同步：打开新标签页同步一次即可');
      else if (push.reason === 'remote-newer') setStatus('已添加 · 已存本机，云端有更新：打开新标签页同步一次即可');
      else setStatus(`已添加 · 已存本机，推送失败${push.message ? `：${push.message}` : ''}，打开新标签页可重试同步`);
    } catch {
      setSaving(false);
      setStatus('保存失败，请重试');
    }
  };

  const fieldCls =
    'w-full flex items-center gap-2 rounded-xl bg-white/[0.07] border border-white/10 px-3 py-2.5 text-sm text-white placeholder:text-white/35 outline-none focus:border-violet-400/60';

  return (
    <div className="w-[360px] min-h-[520px] bg-[#17171d] text-white p-4 flex flex-col gap-3 font-sans">
      <button
        type="button"
        data-testid="popup-download-desktop"
        onClick={openDesktopDownload}
        className="flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.07] border border-white/10 px-2 py-2.5 text-sm hover:bg-white/10"
      >
        <Download size={16} /> 下载桌面待办 App
      </button>
      <div className="flex gap-2">
        <button
          type="button"
          data-testid="popup-open-home"
          onClick={openHome}
          className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.07] border border-white/10 px-2 py-2.5 text-sm hover:bg-white/10"
        >
          <Home size={16} /> 打开主页
        </button>
        <button
          type="button"
          data-testid="popup-open-sidepanel"
          onClick={() => void openSidePanel()}
          className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.07] border border-white/10 px-2 py-2.5 text-sm hover:bg-white/10"
        >
          <PanelRightOpen size={16} /> 打开侧边栏
        </button>
      </div>

      {store?.status === 'uninitialized' ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center">
          <p className="text-sm text-white/80">还没读到杂盒数据</p>
          <p className="text-xs text-white/50 leading-relaxed">先打开一次杂盒主页完成初始化，<br />再点扩展图标添加网站。</p>
          <button
            type="button"
            onClick={openHome}
            className="rounded-xl bg-blue-500 px-4 py-2 text-sm hover:bg-blue-400"
          >
            打开主页
          </button>
        </div>
      ) : (
        <>
          <label className={fieldCls}>
            <Link2 size={16} className="shrink-0 text-white/50" />
            <input
              data-testid="popup-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setNameTouched(true);
                resetAdded();
              }}
              placeholder="名称"
              className="min-w-0 flex-1 bg-transparent outline-none"
            />
          </label>
          {manualUrl ? (
            <label className={fieldCls}>
              <Globe size={16} className="shrink-0 text-white/50" />
              <input
                data-testid="popup-url"
                value={pageUrl}
                onChange={(e) => {
                  setPageUrl(e.target.value);
                  resetAdded();
                }}
                placeholder="网址，如 https://example.com"
                className="min-w-0 flex-1 bg-transparent outline-none"
              />
            </label>
          ) : (
            <p data-testid="popup-url" title={pageUrl} className="truncate px-1 text-xs text-white/45">
              {pageUrl || '正在读取当前网页…'}
            </p>
          )}

          <div className="flex justify-center py-1">
 <img src={previewSrc} alt="图标预览" className="h-[76px] w-[76px] rounded-[20px]" />
          </div>

          <div className="grid grid-cols-9 gap-2 px-1">
            {LETTER_ICON_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                data-testid={`popup-color-${c}`}
                aria-label={`颜色 ${c}`}
                onClick={() => {
                  setColor(c);
                  setPickerOpen(false);
                  resetAdded();
                }}
                className={`h-6 w-6 rounded-full transition-transform hover:scale-110 ${color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-[#17171d]' : ''}`}
                style={{ backgroundColor: c }}
              />
            ))}
            <button
              type="button"
              data-testid="popup-color-auto"
              aria-label="自定义颜色"
              title="自定义颜色"
              onClick={() => setPickerOpen((v) => !v)}
              className={`h-6 w-6 rounded-full transition-transform hover:scale-110 ${color === '' || isCustomColor ? 'ring-2 ring-white ring-offset-2 ring-offset-[#17171d]' : ''}`}
              style={
                isCustomColor
                  ? { backgroundColor: color }
                  : { background: 'conic-gradient(#f43f5e, #f59e0b, #22c55e, #3b82f6, #8b5cf6, #f43f5e)' }
              }
            />
          </div>

          {pickerOpen && (
            <div data-testid="popup-color-panel" className="flex items-center gap-2 px-1">
              <input
                type="color"
                data-testid="popup-custom-color"
                aria-label="选择颜色"
                value={color || '#8b5cf6'}
                onChange={(e) => {
                  setColor(e.target.value);
                  resetAdded();
                }}
                className="h-8 w-11 shrink-0 cursor-pointer rounded-lg border border-white/15 bg-transparent p-0.5"
              />
              <span className="min-w-0 flex-1 truncate text-xs text-white/60">
                {color ? `当前 ${color}` : '自动配色（选个颜色用自定义）'}
              </span>
              <button
                type="button"
                data-testid="popup-color-auto-reset"
                onClick={() => {
                  setColor('');
                  resetAdded();
                }}
                className="shrink-0 rounded-lg bg-white/[0.07] border border-white/10 px-2.5 py-1.5 text-xs hover:bg-white/10"
              >
                自动配色
              </button>
            </div>
          )}

          <label className={fieldCls}>
            <Type size={16} className="shrink-0 text-white/50" />
            <input
              data-testid="popup-icon-text"
              value={iconText}
              onCompositionStart={() => {
                iconTextComposing.current = true;
              }}
              onCompositionEnd={(e) => {
                iconTextComposing.current = false;
                setIconText(clampIconText(e.currentTarget.value));
                resetAdded();
              }}
              onChange={(e) => {
                const v = e.target.value;
                setIconText(iconTextComposing.current ? v : clampIconText(v));
                resetAdded();
              }}
              placeholder="图标文字，建议1–2个字符"
              className="min-w-0 flex-1 bg-transparent outline-none"
            />
          </label>

          <button
            type="button"
            data-testid="popup-confirm"
            onClick={() => void onConfirm()}
            disabled={saving || !name.trim() || !urlValid || duplicate || added}
            className="mt-1 flex items-center justify-center gap-1.5 rounded-xl bg-blue-500 py-3 text-[15px] font-medium hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {added && <Check size={17} />}
            {added ? '已添加' : duplicate ? '已在悬浮组里' : saving ? '保存中…' : '确定'}
          </button>

          <p data-testid="popup-status" className="min-h-[18px] px-1 text-center text-xs text-white/60">
            {duplicate && !added ? '这个网站已在悬浮组里了。' : status}
          </p>
          {!nameTouched && pageUrl && (
            <p className="px-1 text-center text-[11px] text-white/35">名称默认取当前网页标题，可以改。</p>
          )}
        </>
      )}
    </div>
  );
}

createRoot(document.getElementById('popup-root')!).render(<PopupApp />);
