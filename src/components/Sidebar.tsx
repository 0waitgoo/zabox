import React, { useEffect, useRef, useState } from 'react';
import { useLang, setLang } from '../i18n/useLang';
import { LANGS } from '../i18n/strings';

/**
 * 语言切换（2026-10-31 分段钮；2026-11-29 改下拉框）：
 * 按钮与下拉每行只显示语言自称（中文/English/日本語/한국어/Español），不要国旗
 * （2026-11-29 用户令：很多地方都用英语，一面国旗代表不了一门语言）；
 * 点一种即切换并关闭，点外侧或按 Esc 关闭，关闭后焦点回到按钮。只存本机。
 * 下拉用 absolute 相对按钮容器定位（LeftRail 的 -translate-x-1/2 是 transform，
 * fixed 后代会错位，absolute 相对 relative 容器不受影响）。
 */
export function LangToggle() {
  const { lang, t } = useLang();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const current = LANGS.find((l) => l.code === lang) ?? LANGS[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open ]);

  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (!open && wasOpenRef.current) btnRef.current?.focus();
    wasOpenRef.current = open;
  }, [open ]);

  return (
    <div ref={wrapRef} data-lang-toggle className="relative shrink-0">
      <button
        ref={btnRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('topbar.lang')}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-semibold leading-none text-white transition-colors hover:bg-white/10"
      >
        <span>{current.name}</span>
        <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true" className={`transition-transform ${open ? 'rotate-180' : ''}`}>
          <path d="M1 2.5 L4 5.5 L7 2.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </button>
      {open && (
        <div
          role="menu"
          aria-label={t('topbar.lang')}
          data-lang-menu
          className="absolute right-0 top-full z-50 mt-1.5 w-40 overflow-hidden rounded-xl border border-white/10 bg-[#17181c]/95 py-1 shadow-lg shadow-black/40 backdrop-blur"
        >
          {LANGS.map((l) => {
            const active = l.code === lang;
            return (
              <button
                key={l.code}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  setLang(l.code);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs transition-colors ${
                  active ? 'bg-white/10 font-semibold text-white' : 'text-white/80 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="flex-1">{l.name}</span>
                {active && (
                  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M2 6.5 L4.8 9 L10 3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * 顶栏 LOGO（2026-11-26 用户换新）：黑白像素猫透明 PNG（2026-12-18 用户定界面用黑白版、宣传用彩色版；深色主题白猫 logo-bw.png、浅色主题黑猫 logo-bw-dark.png，CSS 按 data-theme 切换），置于顶栏最左端，
 * 高度与图标行视觉齐平（28–30px、宽按图比例自动），点击回主页视图。
 * 主页与子页面两处顶栏共用同一组件渲染，位置/尺寸不漂移。
 */
export function TopLogo({ onClick }: { onClick: () => void }) {
  const { t } = useLang();
  return (
    <button
      onClick={onClick}
      title={t('topbar.homeTitle')}
      aria-label={t('topbar.homeTitle')}
      className="shrink-0 flex items-center justify-center transition-opacity duration-300 opacity-90 hover:opacity-100"
    >
      <img src="/logo-bw.png" alt="" draggable={false} className="logo-bw-on-dark h-7 sm:h-[30px] w-auto block select-none" />
      <img src="/logo-bw-dark.png" alt="" draggable={false} className="logo-bw-on-light h-7 sm:h-[30px] w-auto select-none" />
    </button>
  );
}

/**
 * 顶部页面导航（导航 / 工具两图标，含选中态）。
 * 第四十三轮：资讯（报纸）图标从顶栏移除——资讯页降为 AI 资讯小组件的下级功能页，
 * 入口只保留小组件内的「进入资讯页」；三页（主页/资讯/AI导航）共用同一套顶栏渲染，位置不再漂移。
 * 第六十一轮：指南针旁新增「工具」入口（PDF 格式转换工具页），同一 TopNav 组件渲染，
 * 所有页面的顶栏自动同步出现，图标组位置不变。
 * 第八十六轮：独立工具页删除、功能并入主页文件工具组件，扳手随之改为动作按钮
 * （回主页定位组件并打开工作区），不再有「工具页」这个页面与选中态。
 * 第一百零六轮：扳手位改为「预设」入口（五套主页构成一键切换），扳手动作按钮下线；
 * 预设面板由调用方以 presetsNode 注入（组件在 components/v2/PresetMenu）。
 * 第六十四轮：按用户要求全部按钮去底色——不再有主页钮的紫色渐变填充、选中态的白底、
 * hover 底色，只剩白色图标本体；选中/未选中改用不透明度区分（当前页纯白、其余 55%）。
 * 第六十七轮：「主页」（房子）按钮按用户要求删除——回主页统一点左上角 LOGO（第六十四轮已实现）；
 * 主页上没有任何导航钮高亮是预期结果，子页面上当前页图标仍照常纯白高亮。
 */
/**
 * 导航图标行（2026-11-26 用户令：罗盘/AI 导航图标收进预设弹窗，此处只剩预设入口）：
 * TopNav 与左上悬浮栏第 1 行共用同一组，调用方自行决定它与中英切换的排布（横排一行 / 分行）。
 * onPageChange/currentPage 已无图标使用，保留签名以免调用方改动（TopNav/LeftRail 仍传）。
 */
export function TopNavIcons({
  presetsNode,
}: {
  onPageChange: (page: string) => void;
  currentPage: string;
  /** 预设入口（第一百零六轮，接替原扳手位）：面板需要 store，由持有方（App / HomePage）
   * 注入 <PresetMenu store={store} />；文件工具卡与商店入口不受影响，仍在主页上 */
  presetsNode?: React.ReactNode;
}) {
  return (
    <>
      {presetsNode}
    </>
  );
}

export function TopNav({
  onPageChange,
  currentPage,
  presetsNode,
}: {
  onPageChange: (page: string) => void;
  currentPage: string;
  /** 预设入口（第一百零六轮，接替原扳手位）：面板需要 store，由持有方（App / HomePage）
   * 注入 <PresetMenu store={store} />；文件工具卡与商店入口不受影响，仍在主页上 */
  presetsNode?: React.ReactNode;
}) {
  return (
    <nav className="flex items-center gap-1.5 sm:gap-2">
      <TopNavIcons onPageChange={onPageChange} currentPage={currentPage} presetsNode={presetsNode} />
      <LangToggle />
    </nav>
  );
}

export default function Sidebar({
  onPageChange,
  currentPage,
  presetsNode,
}: {
  onPageChange: (page: string) => void;
  currentPage: string;
  presetsNode?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-center gap-4 py-4 w-full shrink-0">
      <TopNav onPageChange={onPageChange} currentPage={currentPage} presetsNode={presetsNode} />
    </div>
  );
}

function NavItem({
  icon,
  active = false,
  onClick,
  label,
  testId,
}: {
  icon: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
  label?: string;
  testId?: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      data-testid={testId}
      className={`p-2 sm:p-2.5 rounded-xl transition-all duration-300 flex items-center justify-center ${active
        ? 'text-white'
        : 'text-white/55 hover:text-white'}`}
    >
      {icon}
    </button>
  );
}
