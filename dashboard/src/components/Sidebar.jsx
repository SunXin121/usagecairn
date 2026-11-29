import React from 'react';
import {
  LayoutDashboard,
  Cpu,
  Table2,
  Settings,
  LogOut,
  Sun,
  Moon,
  Monitor,
  ShieldCheck,
} from 'lucide-react';
import { useTheme } from '../hooks/useTheme.js';
import { maskAccessKey } from '../lib/format.js';

export const NAV_ITEMS = [
  { id: 'dashboard', icon: LayoutDashboard, label: '用量看板', shortLabel: '看板' },
  { id: 'models', icon: Cpu, label: '模型与来源', shortLabel: '模型' },
  { id: 'daily', icon: Table2, label: '每日明细', shortLabel: '明细' },
  { id: 'settings', icon: Settings, label: '设置', shortLabel: '设置' },
];

export function Sidebar({ view, setView, accessKey, onSignOut, autoRefreshMs }) {
  const { theme, setTheme } = useTheme();

  const themeOptions = [
    { id: 'light', icon: Sun, label: '浅色' },
    { id: 'dark', icon: Moon, label: '深色' },
    { id: 'system', icon: Monitor, label: '自动' },
  ];

  return (
    <aside className="hidden w-[236px] shrink-0 flex-col px-3 py-4 lg:flex" aria-label="导航">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-2.5 pb-6 pt-1">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 shadow-sm">
          <img src="/app-icon.png" alt="" width="22" height="22" className="rounded-md" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-bold tracking-tight text-oai-black dark:text-white">
            UsageCairn
          </div>
          <div className="text-[10px] font-medium uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Analytics
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <nav className="space-y-1 text-[13px]">
        {NAV_ITEMS.map(({ id, icon: Icon, label }) => {
          const active = view === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setView(id)}
              aria-current={active ? 'page' : undefined}
              className={`group flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all ${
                active
                  ? 'bg-white font-semibold text-oai-black shadow-sm ring-1 ring-oai-gray-200/80 dark:bg-oai-gray-800/90 dark:text-white dark:ring-oai-gray-700/80'
                  : 'text-oai-gray-600 hover:bg-oai-gray-200/50 hover:text-oai-black dark:text-oai-gray-400 dark:hover:bg-oai-gray-800/50 dark:hover:text-white'
              }`}
            >
              <Icon
                size={16}
                className={
                  active
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-oai-gray-400 transition-colors group-hover:text-oai-gray-700 dark:text-oai-gray-500 dark:group-hover:text-oai-gray-300'
                }
              />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom controls */}
      <div className="mt-auto space-y-3 pt-4">
        {/* Connection badge */}
        <div className="rounded-xl border border-oai-gray-200/80 bg-white/70 p-3 dark:border-oai-gray-800/80 dark:bg-oai-gray-900/60">
          <div className="flex items-center justify-between text-[11px]">
            <span className="flex items-center gap-1.5 font-medium text-oai-gray-700 dark:text-oai-gray-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              已连接
            </span>
            <span className="font-mono text-[10px] text-oai-gray-400 dark:text-oai-gray-500">
              {maskAccessKey(accessKey)}
            </span>
          </div>
          <div className="mt-1.5 flex items-center gap-1 text-[10px] text-oai-gray-400 dark:text-oai-gray-500">
            <ShieldCheck size={11} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span className="truncate">
              {autoRefreshMs > 0 ? `自动刷新: ${autoRefreshMs / 60000} 分钟` : '手动刷新模式'}
            </span>
          </div>
        </div>

        {/* Theme Switcher */}
        <div className="grid grid-cols-3 gap-1 rounded-xl border border-oai-gray-200/80 bg-oai-gray-100/80 p-1 dark:border-oai-gray-800 dark:bg-oai-gray-900">
          {themeOptions.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTheme(id)}
              title={label}
              className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-medium transition-all ${
                theme === id
                  ? 'bg-white text-oai-black shadow-sm dark:bg-oai-gray-800 dark:text-white'
                  : 'text-oai-gray-500 hover:text-oai-black dark:text-oai-gray-400 dark:hover:text-white'
              }`}
            >
              <Icon size={12} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Sign Out */}
        {accessKey && (
          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-oai-gray-200/80 bg-transparent px-3 py-2 text-xs font-medium text-oai-gray-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-oai-gray-800 dark:text-oai-gray-400 dark:hover:border-red-900/50 dark:hover:bg-red-950/30 dark:hover:text-red-400"
          >
            <LogOut size={14} />
            <span>退出账号</span>
          </button>
        )}
      </div>
    </aside>
  );
}

export function MobileBottomNav({ view, setView }) {
  return (
    <nav
      aria-label="移动端导航"
      className="flex items-center justify-around border-t border-oai-gray-200 bg-white/95 px-2 py-1.5 backdrop-blur dark:border-oai-gray-800 dark:bg-oai-gray-900/95 lg:hidden"
    >
      {NAV_ITEMS.map(({ id, icon: Icon, shortLabel }) => {
        const active = view === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setView(id)}
            className={`flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[11px] font-medium transition-colors ${
              active
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-oai-gray-500 dark:text-oai-gray-400'
            }`}
          >
            <Icon size={17} />
            <span>{shortLabel}</span>
          </button>
        );
      })}
    </nav>
  );
}
