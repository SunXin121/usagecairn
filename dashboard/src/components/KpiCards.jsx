import React from 'react';
import {
  Zap,
  ArrowDownUp,
  Flame,
  Layers,
  CalendarDays,
  MessageSquare,
  DollarSign,
} from 'lucide-react';
import {
  formatTokens,
  formatNumber,
  formatUsd,
  formatPercent,
  formatCostPerMillion,
  getSourceMeta,
} from '../lib/format.js';

export function KpiCards({ insights, range, loading, compactNumbers }) {
  const hasData = insights.total > 0;
  const skeleton = loading && !hasData;

  return (
    <div className="space-y-4">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-oai-gray-200/90 bg-gradient-to-br from-white via-white to-emerald-50/60 p-6 shadow-sm dark:border-oai-gray-800 dark:from-oai-gray-900 dark:via-oai-gray-900 dark:to-emerald-950/30 sm:p-7">
        {/* Subtle decorative emerald glow */}
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl dark:bg-emerald-400/10" />

        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
              <Zap size={11} />
              <span>总 Tokens 消耗</span>
            </div>
            <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <div
                className="font-mono text-4xl font-bold tabular-nums tracking-tight text-oai-black dark:text-white sm:text-5xl md:text-6xl"
                title={`精确值: ${formatNumber(insights.total)}`}
              >
                {skeleton ? (
                  <span className="inline-block h-[1em] w-44 animate-pulse rounded-xl bg-oai-gray-200 dark:bg-oai-gray-800" />
                ) : (
                  formatTokens(insights.total, compactNumbers)
                )}
              </div>
              {!skeleton && compactNumbers && insights.total >= 1000 && (
                <span className="font-mono text-xs tabular-nums text-oai-gray-400 dark:text-oai-gray-500">
                  ({formatNumber(insights.total)})
                </span>
              )}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-oai-gray-500 dark:text-oai-gray-400">
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                <CalendarDays size={13} className="text-oai-gray-400" />
                {range.from} → {range.to}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                <MessageSquare size={13} className="text-oai-gray-400" />
                {formatNumber(insights.sessions)} 次会话
              </span>
              {insights.activeDays > 0 && (
                <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                  · {insights.activeDays} 个活跃日
                </span>
              )}
            </div>
          </div>

          {/* Cost highlight box */}
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-oai-gray-200/80 bg-white/80 px-5 py-3.5 backdrop-blur dark:border-oai-gray-800 dark:bg-oai-gray-950/60">
            <div>
              <div className="flex items-center gap-1 text-[11px] font-medium text-oai-gray-500 dark:text-oai-gray-400">
                <DollarSign size={12} className="text-emerald-600 dark:text-emerald-400" />
                <span>估算总费用</span>
              </div>
              <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400 sm:text-3xl">
                {skeleton ? (
                  <span className="inline-block h-7 w-20 animate-pulse rounded-lg bg-oai-gray-200 dark:bg-oai-gray-800" />
                ) : (
                  formatUsd(insights.cost)
                )}
              </div>
            </div>
            <div className="h-9 w-px bg-oai-gray-200 dark:bg-oai-gray-800" />
            <div className="space-y-1 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="text-oai-gray-400 dark:text-oai-gray-500">均价 / 1M</span>
                <span className="font-mono font-semibold tabular-nums text-oai-gray-700 dark:text-oai-gray-200">
                  {formatCostPerMillion(insights.cost, insights.total)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-oai-gray-400 dark:text-oai-gray-500">活跃日均</span>
                <span className="font-mono font-semibold tabular-nums text-oai-gray-700 dark:text-oai-gray-200">
                  {formatUsd(insights.avgDailyCost)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Secondary Metric Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1: Input vs Output */}
        <div className="rounded-xl border border-oai-gray-200/90 bg-white p-4 shadow-sm transition-colors hover:border-oai-gray-300 dark:border-oai-gray-800 dark:bg-oai-gray-900 dark:hover:border-oai-gray-700">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-oai-gray-500 dark:text-oai-gray-400">输入 / 输出</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <ArrowDownUp size={14} />
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2 font-mono tabular-nums">
            <span className="text-xl font-bold text-oai-black dark:text-white">
              {formatTokens(insights.input, compactNumbers)}
            </span>
            <span className="text-xs text-oai-gray-400">/</span>
            <span className="text-base font-semibold text-amber-600 dark:text-amber-400">
              {formatTokens(insights.output, compactNumbers)}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-oai-gray-500 dark:text-oai-gray-400">
            <span>
              {insights.reasoning > 0 ? `推理 ${formatTokens(insights.reasoning, compactNumbers)}` : '输入与输出比例'}
            </span>
            <span className="font-mono font-medium tabular-nums">
              {insights.ioRatio > 0 ? `${insights.ioRatio.toFixed(1)}:1` : '—'}
            </span>
          </div>
        </div>

        {/* Card 2: Cache Hit Rate */}
        <div className="rounded-xl border border-oai-gray-200/90 bg-white p-4 shadow-sm transition-colors hover:border-oai-gray-300 dark:border-oai-gray-800 dark:bg-oai-gray-900 dark:hover:border-oai-gray-700">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-oai-gray-500 dark:text-oai-gray-400">缓存命中率</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
              <Zap size={14} />
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2 font-mono tabular-nums">
            <span className="text-xl font-bold text-oai-black dark:text-white">
              {formatPercent(insights.cacheHitRate)}
            </span>
            <span className="text-xs text-cyan-600 dark:text-cyan-400">
              {formatTokens(insights.cacheRead, compactNumbers)} 命中
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-oai-gray-100 dark:bg-oai-gray-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500 transition-all duration-500"
              style={{ width: `${Math.min(100, Math.round(insights.cacheHitRate * 100))}%` }}
            />
          </div>
        </div>

        {/* Card 3: Daily Average & Peak */}
        <div className="rounded-xl border border-oai-gray-200/90 bg-white p-4 shadow-sm transition-colors hover:border-oai-gray-300 dark:border-oai-gray-800 dark:bg-oai-gray-900 dark:hover:border-oai-gray-700">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-oai-gray-500 dark:text-oai-gray-400">日均与峰值</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Flame size={14} />
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2 font-mono tabular-nums">
            <span className="text-xl font-bold text-oai-black dark:text-white">
              {formatTokens(insights.avgDailyTokens, compactNumbers)}
            </span>
            <span className="text-[11px] text-oai-gray-400">/ 活跃日</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-oai-gray-500 dark:text-oai-gray-400">
            <span className="truncate">
              峰值 {insights.peakDay ? insights.peakDay.day : '—'}
            </span>
            <span className="font-mono font-medium tabular-nums text-oai-gray-700 dark:text-oai-gray-300">
              {insights.peakDay ? formatTokens(insights.peakDay.total_tokens, compactNumbers) : '—'}
            </span>
          </div>
        </div>

        {/* Card 4: Active Sources & Models */}
        <div className="rounded-xl border border-oai-gray-200/90 bg-white p-4 shadow-sm transition-colors hover:border-oai-gray-300 dark:border-oai-gray-800 dark:bg-oai-gray-900 dark:hover:border-oai-gray-700">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-oai-gray-500 dark:text-oai-gray-400">来源与模型</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Layers size={14} />
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2 font-mono tabular-nums">
            <span className="text-xl font-bold text-oai-black dark:text-white">
              {insights.sourceCount}
            </span>
            <span className="text-xs text-oai-gray-400">个来源 ·</span>
            <span className="text-base font-semibold text-emerald-600 dark:text-emerald-400">
              {insights.modelCount}
            </span>
            <span className="text-xs text-oai-gray-400">个模型</span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-oai-gray-500 dark:text-oai-gray-400">
            <span className="shrink-0">主力</span>
            <span className="truncate font-medium text-oai-gray-700 dark:text-oai-gray-300" title={insights.topModel?.model || ''}>
              {insights.topSource ? `${getSourceMeta(insights.topSource.source).label}` : '—'}
              {insights.topModel ? ` · ${insights.topModel.model}` : ''}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
