import React, { useState } from 'react';
import { Eye, EyeOff, KeyRound, ShieldCheck, Sun, Moon, Monitor, ArrowRight, Terminal, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { useTheme } from '../hooks/useTheme.js';

export function AuthScreen({ onConnect, error, loading }) {
  const [draft, setDraft] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [remember, setRemember] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const { theme, setTheme } = useTheme();

  const handleSubmit = (event) => {
    event.preventDefault();
    onConnect(draft, remember);
  };

  const themes = [
    { id: 'light', icon: Sun, label: '浅色' },
    { id: 'dark', icon: Moon, label: '深色' },
    { id: 'system', icon: Monitor, label: '跟随系统' },
  ];

  return (
    <div className="relative flex min-h-full w-full flex-col items-center justify-center overflow-hidden px-4 py-12">
      {/* Ambient emerald radial wash & subtle dot grid */}
      <div className="pointer-events-none absolute inset-0 bg-grid-pattern opacity-40 dark:opacity-20" />
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[680px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl dark:bg-emerald-500/15" />

      {/* Top right theme switcher */}
      <div className="absolute right-4 top-4 z-10 flex items-center gap-0.5 rounded-full border border-oai-gray-200/80 bg-white/80 p-1 backdrop-blur dark:border-oai-gray-800 dark:bg-oai-gray-900/80">
        {themes.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTheme(id)}
            title={label}
            aria-label={label}
            className={`rounded-full p-1.5 transition-colors ${
              theme === id
                ? 'bg-emerald-600 text-white shadow-sm dark:bg-emerald-500 dark:text-oai-black'
                : 'text-oai-gray-500 hover:text-oai-black dark:text-oai-gray-400 dark:hover:text-white'
            }`}
          >
            <Icon size={14} />
          </button>
        ))}
      </div>

      <div className="relative z-10 w-full max-w-md animate-slide-up">
        {/* Brand header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/15 to-teal-500/10 shadow-lg shadow-emerald-500/10 dark:from-emerald-500/20 dark:to-teal-500/5">
            <img src="/app-icon.png" alt="UsageCairn" width="36" height="36" className="rounded-lg" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-oai-black dark:text-white">
            UsageCairn
          </h1>
          <p className="mt-1.5 text-sm text-oai-gray-500 dark:text-oai-gray-400">
            私有 AI 用量与费用分析看板
          </p>
        </div>

        {/* Main card */}
        <div className="overflow-hidden rounded-2xl border border-oai-gray-200/90 bg-white/95 shadow-xl shadow-black/[0.04] backdrop-blur dark:border-oai-gray-800 dark:bg-oai-gray-900/95 dark:shadow-black/30">
          <div className="p-6 sm:p-7">
            <div className="flex items-center gap-2 text-sm font-semibold text-oai-black dark:text-white">
              <KeyRound size={16} className="text-emerald-600 dark:text-emerald-400" />
              <span>连接用量账号</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-oai-gray-500 dark:text-oai-gray-400">
              输入服务端配置的 <code className="rounded bg-oai-gray-100 px-1.5 py-0.5 font-mono text-[11px] text-oai-gray-700 dark:bg-oai-gray-800 dark:text-oai-gray-300">ACCESS_KEY</code> 访问密钥。支持任意非空自定义密钥。
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="access-key-input" className="mb-1.5 block text-xs font-medium text-oai-gray-700 dark:text-oai-gray-300">
                  访问密钥
                </label>
                <div className="relative">
                  <input
                    id="access-key-input"
                    type={showKey ? 'text' : 'password'}
                    aria-label="访问密钥"
                    autoComplete="off"
                    spellCheck="false"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="输入访问密钥"
                    className="w-full rounded-xl border border-oai-gray-200 bg-oai-gray-50/70 py-2.5 pl-3.5 pr-10 font-mono text-sm text-oai-black transition-colors placeholder:font-sans placeholder:text-oai-gray-400 focus:border-emerald-500 focus:bg-white dark:border-oai-gray-700 dark:bg-oai-gray-950/60 dark:text-white dark:placeholder:text-oai-gray-500 dark:focus:border-emerald-400 dark:focus:bg-oai-gray-950"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey((prev) => !prev)}
                    aria-label={showKey ? '隐藏密钥' : '显示密钥'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-oai-gray-400 transition-colors hover:text-oai-gray-700 dark:hover:text-oai-gray-200"
                  >
                    {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-oai-gray-100 bg-oai-gray-50/60 px-3 py-2.5 text-xs transition-colors hover:border-oai-gray-200 dark:border-oai-gray-800/80 dark:bg-oai-gray-950/40 dark:hover:border-oai-gray-700">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-oai-gray-300 accent-emerald-600"
                  />
                  <span className="font-medium text-oai-gray-700 dark:text-oai-gray-300">在此浏览器保持登录</span>
                </div>
                <span className="text-[11px] text-oai-gray-400 dark:text-oai-gray-500">
                  {remember ? '本地持久' : '仅当前会话'}
                </span>
              </label>

              {error && (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition-all hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60 dark:bg-emerald-500 dark:text-oai-black dark:hover:bg-emerald-400"
              >
                <span>{loading ? '正在验证…' : '连接'}</span>
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
              </button>
            </form>
          </div>

          {/* Privacy & help footer */}
          <div className="border-t border-oai-gray-100 bg-oai-gray-50/60 px-6 py-3.5 dark:border-oai-gray-800/80 dark:bg-oai-gray-950/40 sm:px-7">
            <div className="flex items-center justify-between text-[11px] text-oai-gray-500 dark:text-oai-gray-400">
              <span className="flex items-center gap-1.5">
                <ShieldCheck size={13} className="text-emerald-600 dark:text-emerald-400" />
                仅统计 Token 计数与费用，不含会话正文
              </span>
              <button
                type="button"
                onClick={() => setShowHelp((prev) => !prev)}
                className="flex items-center gap-1 font-medium text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
              >
                <HelpCircle size={12} />
                <span>配置指引</span>
                {showHelp ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
              </button>
            </div>

            {showHelp && (
              <div className="mt-3 space-y-2 rounded-xl border border-oai-gray-200/80 bg-white p-3 text-[11px] text-oai-gray-600 dark:border-oai-gray-800 dark:bg-oai-gray-900 dark:text-oai-gray-400">
                <div className="flex items-center gap-1.5 font-medium text-oai-gray-800 dark:text-oai-gray-200">
                  <Terminal size={12} className="text-emerald-600 dark:text-emerald-400" />
                  <span>本机采集端连接命令</span>
                </div>
                <pre className="overflow-x-auto rounded-lg bg-oai-gray-950 px-2.5 py-2 font-mono text-[11px] text-emerald-300">
                  {`npx usagecairn@latest connect \\\n  --api-url ${typeof window !== 'undefined' ? window.location.origin : 'https://your-site.vercel.app'} \\\n  --key '<你的 ACCESS_KEY>'`}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
