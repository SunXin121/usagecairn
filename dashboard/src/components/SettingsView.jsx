import React, { useState } from 'react';
import {
  KeyRound,
  Terminal,
  Copy,
  Check,
  Sun,
  Moon,
  Monitor,
  Download,
  RefreshCw,
  LogOut,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { useTheme } from '../hooks/useTheme.js';
import {
  maskAccessKey,
  exportDailyCsv,
  exportUsageJson,
} from '../lib/format.js';

function CopyCommandRow({ label, command }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (_) {
      // Clipboard API may be unavailable in non-HTTPS contexts.
    }
  };

  return (
    <div className="rounded-xl border border-oai-gray-200/80 bg-oai-gray-50/70 p-3 dark:border-oai-gray-800 dark:bg-oai-gray-950/60">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-[11px] font-medium text-oai-gray-500 dark:text-oai-gray-400">{label}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-emerald-700 transition-colors hover:bg-emerald-500/10 dark:text-emerald-400"
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          <span>{copied ? '已复制' : '复制'}</span>
        </button>
      </div>
      <code className="block overflow-x-auto whitespace-nowrap font-mono text-xs text-oai-gray-800 dark:text-oai-gray-200">
        {command}
      </code>
    </div>
  );
}

export function SettingsView({
  accessKey,
  remembered,
  onToggleRemember,
  onSignOut,
  prefs,
  onUpdatePrefs,
  usage,
  range,
  tz,
}) {
  const { theme, setTheme } = useTheme();
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://your-site.vercel.app';

  const themeOptions = [
    { id: 'light', icon: Sun, label: '浅色模式' },
    { id: 'dark', icon: Moon, label: '深色模式' },
    { id: 'system', icon: Monitor, label: '跟随系统' },
  ];

  const refreshOptions = [
    { value: 0, label: '关闭' },
    { value: 60000, label: '每 1 分钟' },
    { value: 300000, label: '每 5 分钟' },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Connection & Account Card */}
      <div className="rounded-2xl border border-oai-gray-200/90 bg-white p-6 shadow-sm dark:border-oai-gray-800 dark:bg-oai-gray-900">
        <div className="flex items-center gap-2 text-sm font-semibold text-oai-black dark:text-white">
          <KeyRound size={16} className="text-emerald-600 dark:text-emerald-400" />
          <h2>数据连接</h2>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-oai-gray-500 dark:text-oai-gray-400">
          当前账号已连接。CLI 使用同一访问密钥上传，执行 <code className="rounded bg-oai-gray-100 px-1 py-0.5 font-mono dark:bg-oai-gray-800">usagecairn sync</code> 或{' '}
          <code className="rounded bg-oai-gray-100 px-1 py-0.5 font-mono dark:bg-oai-gray-800">usagecairn upload</code> 后刷新看板。
        </p>

        <dl className="mt-4 space-y-2.5 rounded-xl border border-oai-gray-100 bg-oai-gray-50/70 p-3.5 text-xs dark:border-oai-gray-800 dark:bg-oai-gray-950/60">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-oai-gray-500 dark:text-oai-gray-400">访问密钥（脱敏）</dt>
            <dd className="font-mono font-semibold text-oai-black dark:text-white">{maskAccessKey(accessKey)}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-oai-gray-500 dark:text-oai-gray-400">服务地址</dt>
            <dd className="truncate font-mono text-oai-gray-700 dark:text-oai-gray-300">{origin}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-oai-gray-500 dark:text-oai-gray-400">统计时区</dt>
            <dd className="font-mono text-oai-gray-700 dark:text-oai-gray-300">{tz}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-oai-gray-500 dark:text-oai-gray-400">浏览器保存方式</dt>
            <dd>
              <button
                type="button"
                onClick={onToggleRemember}
                className="rounded-md border border-oai-gray-200 bg-white px-2.5 py-1 text-[11px] font-medium text-oai-gray-700 transition-colors hover:border-emerald-500 dark:border-oai-gray-700 dark:bg-oai-gray-900 dark:text-oai-gray-200"
              >
                {remembered ? '本地持久（切换为仅会话）' : '仅当前会话（切换为持久）'}
              </button>
            </dd>
          </div>
        </dl>

        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-950/70"
          >
            <LogOut size={14} />
            <span>退出并清除会话密钥</span>
          </button>
        </div>
      </div>

      {/* Appearance & Display Preferences */}
      <div className="rounded-2xl border border-oai-gray-200/90 bg-white p-6 shadow-sm dark:border-oai-gray-800 dark:bg-oai-gray-900">
        <div className="flex items-center gap-2 text-sm font-semibold text-oai-black dark:text-white">
          <SlidersHorizontal size={16} className="text-emerald-600 dark:text-emerald-400" />
          <h2>界面与偏好</h2>
        </div>

        <div className="mt-4 space-y-5">
          {/* Theme */}
          <div>
            <div className="mb-2 text-xs font-medium text-oai-gray-700 dark:text-oai-gray-300">外观主题</div>
            <div className="grid grid-cols-3 gap-2">
              {themeOptions.map(({ id, icon: Icon, label }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTheme(id)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-all ${
                    theme === id
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400 dark:text-emerald-300'
                      : 'border-oai-gray-200 text-oai-gray-600 hover:border-oai-gray-300 dark:border-oai-gray-800 dark:text-oai-gray-400'
                  }`}
                >
                  <Icon size={14} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Number Format */}
          <div className="flex items-center justify-between gap-4 rounded-xl border border-oai-gray-100 bg-oai-gray-50/70 px-3.5 py-3 dark:border-oai-gray-800 dark:bg-oai-gray-950/60">
            <div>
              <div className="text-xs font-medium text-oai-gray-800 dark:text-oai-gray-200">紧凑数字格式</div>
              <div className="mt-0.5 text-[11px] text-oai-gray-400">
                开启时显示如 1.25M，关闭时显示完整数字 1,250,000
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={prefs.compactNumbers}
              onClick={() => onUpdatePrefs({ ...prefs, compactNumbers: !prefs.compactNumbers })}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                prefs.compactNumbers ? 'bg-emerald-600' : 'bg-oai-gray-300 dark:bg-oai-gray-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  prefs.compactNumbers ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Auto refresh */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-oai-gray-700 dark:text-oai-gray-300">
              <RefreshCw size={13} className="text-oai-gray-400" />
              <span>定时自动刷新</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {refreshOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdatePrefs({ ...prefs, autoRefreshMs: opt.value })}
                  className={`rounded-xl border px-3 py-2 text-xs font-medium transition-all ${
                    prefs.autoRefreshMs === opt.value
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400 dark:text-emerald-300'
                      : 'border-oai-gray-200 text-oai-gray-600 hover:border-oai-gray-300 dark:border-oai-gray-800 dark:text-oai-gray-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* CLI Quick Reference */}
      <div className="rounded-2xl border border-oai-gray-200/90 bg-white p-6 shadow-sm dark:border-oai-gray-800 dark:bg-oai-gray-900">
        <div className="flex items-center gap-2 text-sm font-semibold text-oai-black dark:text-white">
          <Terminal size={16} className="text-emerald-600 dark:text-emerald-400" />
          <h2>采集端常用命令</h2>
        </div>
        <p className="mt-1.5 text-xs text-oai-gray-500 dark:text-oai-gray-400">
          在安装 AI Agent 的电脑终端中执行以下命令同步数据。
        </p>

        <div className="mt-4 space-y-2.5">
          <CopyCommandRow
            label="连接当前远端服务"
            command={`npx usagecairn@latest connect --api-url ${origin} --key '<你的访问密钥>'`}
          />
          <CopyCommandRow label="扫描本地记录并立即上传" command="npx usagecairn@latest sync" />
          <CopyCommandRow label="查看本机连接状态与队列" command="npx usagecairn@latest status" />
          <CopyCommandRow label="重传本地完整账本" command="npx usagecairn@latest upload --replay" />
        </div>
      </div>

      {/* Data Export & Privacy */}
      <div className="flex flex-col justify-between rounded-2xl border border-oai-gray-200/90 bg-white p-6 shadow-sm dark:border-oai-gray-800 dark:bg-oai-gray-900">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-oai-black dark:text-white">
            <Download size={16} className="text-emerald-600 dark:text-emerald-400" />
            <h2>数据导出</h2>
          </div>
          <p className="mt-1.5 text-xs text-oai-gray-500 dark:text-oai-gray-400">
            将当前时间范围（<span className="font-mono">{range.from} → {range.to}</span>）的统计结果导出到本地进行分析或归档。
          </p>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={!usage?.daily?.length}
              onClick={() => exportDailyCsv(usage?.daily || [], range)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-40 dark:bg-emerald-500 dark:text-oai-black dark:hover:bg-emerald-400"
            >
              <Download size={14} />
              <span>导出每日明细 (CSV)</span>
            </button>
            <button
              type="button"
              disabled={!usage}
              onClick={() => exportUsageJson(usage, range)}
              className="inline-flex items-center gap-2 rounded-xl border border-oai-gray-200 bg-white px-4 py-2 text-xs font-semibold text-oai-gray-700 transition-colors hover:border-oai-gray-300 disabled:opacity-40 dark:border-oai-gray-700 dark:bg-oai-gray-900 dark:text-oai-gray-200"
            >
              <Download size={14} />
              <span>导出完整统计 (JSON)</span>
            </button>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5 text-xs text-oai-gray-600 dark:text-oai-gray-400">
          <div className="flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-300">
            <ShieldCheck size={14} />
            <span>隐私边界说明</span>
          </div>
          <p className="mt-1 leading-relaxed text-[11px]">
            UsageCairn 仅上传按小时汇总的 Token 计数、来源、模型名称与估算费用，从不上传提示词、代码片段或对话正文。费用为基于公开费率或来源上报值的估算结果。
          </p>
        </div>
      </div>
    </div>
  );
}
