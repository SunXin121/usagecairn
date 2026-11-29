import React from 'react';
import { ChevronRight } from 'lucide-react';
import {
  getSourceMeta,
  formatTokens,
  formatUsd,
  formatPercent,
} from '../lib/format.js';

export function SourceBreakdown({ sources = [], compactNumbers, onSelectSource }) {
  const totalTokens = sources.reduce((sum, item) => sum + (Number(item.total_tokens) || 0), 0);

  return (
    <div className="flex flex-col rounded-2xl border border-oai-gray-200/90 bg-white p-5 shadow-sm dark:border-oai-gray-800 dark:bg-oai-gray-900">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-oai-black dark:text-white">Agent 来源分布</h2>
          <p className="mt-0.5 text-[11px] text-oai-gray-400 dark:text-oai-gray-500">
            各 AI 工具的用量占比与估算费用
          </p>
        </div>
        {sources.length > 0 && (
          <span className="font-mono text-[11px] text-oai-gray-400 dark:text-oai-gray-500">
            {sources.length} 个来源
          </span>
        )}
      </div>

      {sources.length === 0 ? (
        <div className="flex flex-1 items-center justify-center py-10 text-xs text-oai-gray-400">
          暂无来源分布数据
        </div>
      ) : (
        <div className="flex flex-1 flex-col justify-between gap-4">
          {/* Stacked progress bar */}
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-oai-gray-100 dark:bg-oai-gray-800">
            {sources.map((row) => {
              const meta = getSourceMeta(row.source);
              const pct = totalTokens > 0 ? ((Number(row.total_tokens) || 0) / totalTokens) * 100 : 0;
              return (
                <span
                  key={row.source}
                  title={`${meta.label}: ${formatPercent(pct / 100)}`}
                  style={{ width: `${pct}%`, backgroundColor: meta.color }}
                  className="transition-all duration-300 first:rounded-l-full last:rounded-r-full"
                />
              );
            })}
          </div>

          {/* Source list */}
          <div className="space-y-1.5">
            {sources.slice(0, 6).map((row) => {
              const meta = getSourceMeta(row.source);
              const ratio = totalTokens > 0 ? (Number(row.total_tokens) || 0) / totalTokens : 0;
              return (
                <button
                  key={row.source}
                  type="button"
                  onClick={() => onSelectSource?.(row.source)}
                  className="group flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-oai-gray-50 dark:hover:bg-oai-gray-800/70"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-white dark:ring-oai-gray-900"
                      style={{ backgroundColor: meta.color }}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-oai-black dark:text-white">
                        {meta.label}
                      </div>
                      <div className="text-[10px] text-oai-gray-400 dark:text-oai-gray-500">
                        {row.model_count || 1} 个模型 · {formatPercent(ratio)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                    <div className="text-right">
                      <div className="font-semibold text-oai-black dark:text-white">
                        {formatTokens(row.total_tokens, compactNumbers)}
                      </div>
                      <div className="text-[10px] text-emerald-600 dark:text-emerald-400">
                        {formatUsd(row.cost_usd)}
                      </div>
                    </div>
                    <ChevronRight
                      size={14}
                      className="text-oai-gray-300 transition-transform group-hover:translate-x-0.5 group-hover:text-oai-gray-500 dark:text-oai-gray-600"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
