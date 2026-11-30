import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Search, LayoutGrid, CornerDownLeft } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { siteIconSrc, type NavGroup, type SiteEntry } from '../../data/groups';
import type { LocalStore } from '../../store/localStore';
import { dockSiteSnapshot } from '../../store/localStore';
import { searchAll } from '../../utils/search';
import { useLang } from '../../i18n/useLang';
import { displayGroupName } from '../../i18n/groupNames';
import { SiteLogo } from './Card';
import { useSiteDragSort } from './useSiteDragSort';

/** 网页搜索引擎：网站版回车默认引擎跟随界面语言（CN→百度，EN→Google），下拉底部两行始终可点；
    扩展版（2026-11-30 Chrome 商店驳回 Red Argon）必须用 chrome.search.query 走用户默认搜索引擎，不外跳百度/Google */
type WebEngine = 'baidu' | 'google';
const webSearchUrl = (engine: WebEngine, q: string): string =>
  engine === 'baidu'
    ? `https://www.baidu.com/s?wd=${encodeURIComponent(q)}`
    : `https://www.google.com/search?q=${encodeURIComponent(q)}`;

/** Chrome Search API：扩展内网页搜索走用户默认搜索引擎。按 tabAddBridge 的同款写法
    取 chrome，不装 @types/chrome。注意官方默认 disposition 是 CURRENT_TAB，
    必须显式传 NEW_TAB，结果才在新标签页打开（原网站版行为也是新标签页）。 */
interface ChromeSearchApi {
  search?: {
    query?: (options: { text: string; disposition?: 'CURRENT_TAB' | 'NEW_TAB' | 'NEW_WINDOW' }) => void;
  };
}
const getChromeSearchQuery = (): ((options: { text: string; disposition?: 'NEW_TAB' }) => void) | undefined => {
  if (typeof window === 'undefined' || window.location.protocol !== 'chrome-extension:') return undefined;
  return (globalThis as unknown as { chrome?: ChromeSearchApi }).chrome?.search?.query;
};

/**
 * 搜索（吸顶由 HomePage 的 sticky 容器负责，本组件只管搜索本身）。
 * 数据来自本地存储的当前编组：支持站点名 / 编组名 / 别名 / 拼音首字母，
 * 站点结果点击直达，编组结果点击原地展开该编组卡。
 * 一栏两模式（2026-10-30）：与 AI 整理共用顶栏一栏，平时只显示其一。
 * `active` 为 false 时本栏 display:none 藏起、但组件不卸载——搜索词保留在
 * 自己的 state 里，不会串到 AI 输入框；切回来时下拉关闭、输入框重新聚焦。
 *
 * 下拉站点行可拖（2026-11-04 用户定）：按住拖动（与卡片拖拽同一套跨组手感，
 * 12px 激活、快照跟随、组卡/Dock 描边高亮）——落到主页组卡上把站点移到那个组，
 * 落到 Dock 栏只加引用、主页数据不动；落回原组或空白处取消。编组行与
 * 网页搜索行（网站版两行、扩展版一行）不可拖；普通点击/回车行为不变，拖完的 click 被吞掉。
 */
export default function StickySearch({
  groups,
  onOpenGroup,
  store,
  active = true,
  bare = false,
}: {
  groups: NavGroup[];
  onOpenGroup: (group: NavGroup) => void;
  /** 传了 store 才接拖拽落盘（移动/加 Dock 引用）；不传则下拉只做搜索 */
  store?: LocalStore;
  /** 是否当前模式；false 时藏起（不卸载，输入内容保留） */
  active?: boolean;
  /** 一体式搜索栏（2026-11-27）：true 时不画自己的框体，只留输入行，
      外层与内层都不定位，下拉锚到统一栏容器（relative，整条同宽） */
  bare?: boolean;
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const { lang, t } = useLang();
  const defaultEngine: WebEngine = lang === 'en' ? 'google' : 'baidu';
  // 扩展内（chrome-extension:// 页面且 chrome.search.query 可用）：网页搜索改走
  // chrome.search.query，只传 text，浏览器用用户默认搜索引擎在新标签页打开结果
  const extensionSearchQuery = getChromeSearchQuery();
  const isExtensionSearch = typeof extensionSearchQuery === 'function';
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);
  activeRef.current = active;
  const prevActiveRef = useRef(active);

  /* 切到 AI 模式：关下拉；切回搜索模式：聚焦输入框（首渲染不聚焦） */
  useEffect(() => {
    const was = prevActiveRef.current;
    prevActiveRef.current = active;
    if (was === active) return;
    if (!active) setOpen(false);
    else inputRef.current?.focus();
  }, [active]);

  const results = useMemo(() => searchAll(query, groups), [query, groups]);
  const hasResults = results.sites.length > 0 || results.groups.length > 0;
  const resultCount = results.groups.length + results.sites.length;

  /* 下拉站点拖拽：跨组模式（只移动/加 Dock，不做下拉内排序）；没传 store 时不接落盘 */
  const groupBySiteId = useMemo(() => {
    const m = new Map<string, NavGroup>();
    for (const g of groups) for (const s of g.sites) if (s.id && !m.has(s.id)) m.set(s.id, g);
    return m;
  }, [groups]);
  const dragSites = useMemo(() => {
    const seen = new Set<string>();
    const out: SiteEntry[] = [];
    for (const h of results.sites) {
      if (h.site.id && !seen.has(h.site.id)) {
        seen.add(h.site.id);
        out.push(h.site);
      }
    }
    return out;
  }, [results]);
  const siteDrag = useSiteDragSort({
    sites: dragSites,
    crossGroupOnly: true,
    getSourceGroupId: (siteId) => groupBySiteId.get(siteId)?.id,
    onMoveToGroup: store
      ? (siteId, targetGroupId) => {
          const src = groupBySiteId.get(siteId);
          if (src) store.moveSite(src.id, siteId, targetGroupId);
        }
      : undefined,
    onDropToDock: store
      ? (siteId) => {
          const hit = results.sites.find((h) => h.site.id === siteId);
          if (hit) store.addDockSite(hit.group.id, siteId, hit.site.url, dockSiteSnapshot(hit.site));
        }
      : undefined,
    onDropToTrash: store
      ? (siteId) => {
          const src = groupBySiteId.get(siteId);
          if (src) store.deleteSite(src.id, siteId);
        }
      : undefined,
  });

  useEffect(() => {
    if (activeIndex >= 0) {
      document.getElementById(`${listId}-${activeIndex}`)?.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, listId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // 2026-11-27 用户令：Ctrl+K / Cmd+K 聚焦快捷键已删除；只保留 Esc 关闭下拉
      if (e.key === 'Escape' && !e.isComposing && activeRef.current) {
        setOpen(false);
        inputRef.current?.blur();
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  const openSite = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
    setOpen(false);
  };

  const openWebSearch = (engine: WebEngine) => {
    const q = query.trim();
    if (!q) return;
    if (isExtensionSearch) {
      // 只传 text + 显式 NEW_TAB：官方默认 disposition 是 CURRENT_TAB，不传会在当前标签页打开
      extensionSearchQuery?.({ text: q, disposition: 'NEW_TAB' });
      setOpen(false);
      return;
    }
    openSite(webSearchUrl(engine, q));
  };

  const handleEnter = () => {
    if (open && activeIndex >= 0 && activeIndex < resultCount) {
      const group = results.groups[activeIndex];
      if (group) {
        onOpenGroup(group);
        setOpen(false);
      } else openSite(results.sites[activeIndex - results.groups.length].site.url);
      return;
    }
    /* 未选中本地结果：回车跳网页搜索（默认引擎跟随语言），不再直达第一个本地站点 */
    openWebSearch(defaultEngine);
  };

  return (
    <div
      ref={containerRef}
      data-search-bar
      aria-hidden={!active}
      className={`${bare ? '' : 'relative '}flex-1 min-w-0 ${active ? '' : 'hidden'}`}
    >
      <div className={bare ? 'contents' : 'relative'}>
        {/* 底色与 C 卡卡面同源：.card-glass-surface 走 --group-card-rgb/alpha + 同款磨砂。
            主题口径（第五十八轮收敛）：白天**不**翻白——index.css 有专门规则把本面钉回暗夜深色值，
            故本面不再挂 .group-card-scope（白天翻深文字的作用域标记）。
            下拉面板是本 div 的兄弟节点，不在作用域内，保持实色不动；
            bare 模式下本行不画框（框体由统一栏提供），contents 让下拉锚到统一栏容器 */}
        <div className={bare
          ? 'flex items-center gap-2 sm:gap-3 min-w-0'
          : 'card-glass-surface flex items-center gap-2 sm:gap-3 h-12 sm:h-13 px-3 sm:px-4 rounded-2xl border border-white/10 focus-within:border-indigo-400/40 transition-colors'}
        >
          <Search size={18} className="text-white/40 shrink-0" />
          <input
            ref={inputRef}
            role="combobox"
            aria-label={t('search.aria')}
            aria-expanded={open && !!query.trim()}
            aria-controls={open && query.trim() ? listId : undefined}
            aria-autocomplete="list"
            aria-activedescendant={open && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(-1);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing || e.keyCode === 229) return;
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                setOpen(true);
                if (resultCount) setActiveIndex((index) =>
                  e.key === 'ArrowDown' ? (index + 1) % resultCount : (index <= 0 ? resultCount - 1 : index - 1));
              }
              if (e.key === 'Enter') {
                e.preventDefault();
                handleEnter();
              }
              if (e.key === 'Tab') setOpen(false);
            }}
            placeholder={t(isExtensionSearch ? 'search.placeholderExt' : 'search.placeholder')}
            className="flex-1 bg-transparent outline-none text-sm sm:text-base placeholder:text-white/35 min-w-0"
          />
          {/* 2026-11-27 用户令：⌘K 视觉提示与 Ctrl+K / Cmd+K 聚焦快捷键均已删除（快捷键逻辑一并去掉，只留 Esc 关闭下拉） */}
          {query && (
            <button
              onClick={() => { setQuery(''); setActiveIndex(-1); inputRef.current?.focus(); }}
              className="text-white/40 hover:text-white text-xs shrink-0 px-1"
            >
              {t('search.clear')}
            </button>
          )}
        </div>

        <AnimatePresence>
          {open && query.trim() && (
            <motion.div
              id={listId}
              role="listbox"
              aria-label={t('search.resultsAria')}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.15 }}
              // 跨组拖拽源标记：长按菜单钩子不对它 500ms 冻结位移（与收起网格/C 卡面/Dock 同一口径）
              data-cross-source
              onPointerDown={siteDrag.onContainerPointerDown}
              onDragStart={siteDrag.onContainerDragStart}
 className="absolute left-0 right-0 top-full mt-2 rounded-3xl bg-[#17171d] border border-white/15 p-2 max-h-[60vh] overflow-y-auto z-50"
            >
              {!hasResults && (
                <div className="px-4 py-6 text-center text-sm text-white/55">{t('search.empty')}</div>
              )}

              {results.groups.length > 0 && (
                <div className="mb-1">
                  <p className="px-3 pt-2 pb-1 text-[10px] font-medium tracking-wider text-white/50 uppercase">{t('search.groupsHeading')}</p>
                  {results.groups.map((group, index) => (
                    <button
                      id={`${listId}-${index}`}
                      role="option"
                      aria-selected={activeIndex === index}
                      tabIndex={-1}
                      style={activeIndex === index ? { backgroundColor: 'rgba(255,255,255,0.08)' } : undefined}
                      key={group.id}
                      onClick={() => {
                        onOpenGroup(group);
                        setOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-2xl hover:bg-white/8 text-left transition-colors"
                    >
                      <span className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-300 flex items-center justify-center shrink-0">
                        <LayoutGrid size={15} />
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-sm font-medium truncate">{displayGroupName(group, lang)}</span>
                        <span className="block text-[11px] text-white/55">{t('search.sitesInGroup', { n: group.sites.length })}</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {results.sites.length > 0 && (
                <div>
                  <p className="px-3 pt-2 pb-1 text-[10px] font-medium tracking-wider text-white/50 uppercase">{t(isExtensionSearch ? 'search.sitesHeadingExt' : 'search.sitesHeading')}</p>
                  {results.sites.map(({ site, group, matchedAlias }, index) => (
                    <button
                      id={`${listId}-${results.groups.length + index}`}
                      role="option"
                      aria-selected={activeIndex === results.groups.length + index}
                      tabIndex={-1}
                      style={activeIndex === results.groups.length + index ? { backgroundColor: 'rgba(255,255,255,0.08)' } : undefined}
                      key={`${group.id}-${site.name}`}
                      // 可拖：跨组拖拽源（编组行与网页搜索行没有此标记，不可拖）
                      data-site-drag-id={site.id}
                      draggable={false}
                      onDragStart={(e) => e.preventDefault()}
                      onClick={() => {
                        // 刚拖完的 click 吞掉，避免拖到组卡/Dock 后顺带打开站点
                        if (siteDrag.consumeSuppressClick()) return;
                        openSite(site.url);
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-2xl hover:bg-white/8 text-left transition-colors group/item cursor-grab active:cursor-grabbing"
                    >
                      <SiteLogo logo={siteIconSrc(site)} name={site.name} url={site.url} size={32} imgSize={22} />
                      <span className="flex-1 min-w-0">
                        <span className="flex items-center gap-2">
                          <span className="text-sm font-medium truncate">{site.name}</span>
                          {matchedAlias && (
                            <span className="text-[9px] font-medium text-indigo-300 bg-indigo-500/20 px-1.5 py-0.5 rounded shrink-0">
                              {t('search.alias', { alias: matchedAlias })}
                            </span>
                          )}
                          {site.dead && (
                            <span className="text-[9px] font-medium text-red-300 bg-red-500/15 px-1.5 py-0.5 rounded shrink-0">{t('search.invalid')}</span>
                          )}
                        </span>
                        <span className="block text-[11px] text-white/55 truncate">{site.description}</span>
                      </span>
                      <span className="text-[11px] text-white/45 shrink-0 hidden sm:flex items-center gap-1">
                        {displayGroupName(group, lang)}
                        <CornerDownLeft size={11} className="opacity-0 group-hover/item:opacity-60" />
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-1 border-t border-white/10 pt-1">
                <p className="px-3 pt-1.5 pb-1 text-[10px] font-medium tracking-wider text-white/50 uppercase">{t('search.webHeading')}</p>
                {isExtensionSearch ? (
                  <button
                    onClick={() => openWebSearch(defaultEngine)}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-2xl hover:bg-white/8 text-left transition-colors"
                  >
                    <span className="w-8 h-8 rounded-lg bg-white/8 text-white/70 flex items-center justify-center shrink-0">
                      <Search size={15} />
                    </span>
                    <span className="flex-1 min-w-0 truncate text-sm">
                      {t('search.searchDefault', { q: query.trim() })}
                    </span>
                  </button>
                ) : (
                  (['baidu', 'google'] as WebEngine[]).map((engine) => (
                    <button
                      key={engine}
                      onClick={() => openWebSearch(engine)}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-2xl hover:bg-white/8 text-left transition-colors"
                    >
                      <span className="w-8 h-8 rounded-lg bg-white/8 text-white/70 flex items-center justify-center shrink-0">
                        <Search size={15} />
                      </span>
                      <span className="flex-1 min-w-0 truncate text-sm">
                        {t('search.searchOn', { engine: engine === 'baidu' ? 'Baidu' : 'Google', q: query.trim() })}
                      </span>
                      {engine === defaultEngine && (
                        <span className="text-[9px] font-medium text-emerald-300 bg-emerald-500/15 px-1.5 py-0.5 rounded shrink-0">
                          {t('search.defaultEngine')}
                        </span>
                      )}
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {siteDrag.dragLayer}
    </div>
  );
}
