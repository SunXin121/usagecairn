import React, { useMemo, useState } from 'react';
import { Search, ArrowUpDown, Cpu, Layers, X } from 'lucide-react';
import {
  getSourceMeta,
  formatTokens,
  formatNumber,
  formatUsd,
  formatPercent,
  formatCostPerMillion,
} from '../lib/format.js';

const SORT_OPTIONS = [
  { id: 'total_tokens', label: '按总 Tokens' },
  { id: 'cost_usd', label: '按估算费用' },
  { id: 'conversation_count', label: '按会话数' },
  { id: 'cost_per_m', label: '按均价 $/1M' },
];

export function ModelsView({ models = [], sources = [], compactNumbers, initialSourceFilter = 'all', onClearSourceFilter }) {
  const [tab, setTab] = useState('models');
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState(initialSourceFilter || 'all');
  const [sortBy, setSortBy] = useState('total_tokens');

  // Sync external source selection (e.g. clicking a source from Overview)
  React.useEffect(() => {
    if (initialSourceFilter && initialSourceFilter !== 'all') {
      setSourceFilter(initialSourceFilter);
      setTab('models');
    }
  }, [initialSourceFilter]);

  const totalTokens = useMemo(
    () => models.reduce((sum, row) => sum + (Number(row.total_tokens) || 0), 0),
    [models]
  );

  const filteredModels = useMemo(() => {
    const q = search.trim().toLowerCase();
    return models
      .filter((row) => {
        if (sourceFilter !== 'all' && row.source !== sourceFilter) return false;
        if (!q) return true;
        const meta = getSourceMeta(row.source);
        return (
          String(row.model || '').toLowerCase().includes(q) ||
          String(row.source || '').toLowerCase().includes(q) ||
          meta.label.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'cost_per_m') {
          const rateA = a.total_tokens > 0 ? (a.cost_usd / a.total_tokens) * 1e6 : 0;
          const rateB = b.total_tokens > 0 ? (b.cost_usd / b.total_tokens) * 1e6 : 0;
          return rateB - rateA;
        }
        return (Number(b[sortBy]) || 0) - (Number(a[sortBy]) || 0);
      });
  }, [models, search, sourceFilter, sortBy]);

  const sortedSources = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...sources]
      .filter((row) => {
        if (!q) return true;
        const meta = getSourceMeta(row.source);
        return String(row.source || '').toLowerCase().includes(q) || meta.label.toLowerCase().includes(q);
      })
      .sort((a, b) => {
        if (sortBy === 'cost_per_m') {
          const rateA = a.total_tokens > 0 ? (a.cost_usd / a.total_tokens) * 1e6 : 0;
          const rateB = b.total_tokens > 0 ? (b.cost_usd / b.total_tokens) * 1e6 : 0;
          return rateB - rateA;
        }
        return (Number(b[sortBy]) || 0) - (Number(a[sortBy]) || 0);
      });
  }, [sources, search, sortBy]);

  const handleSelectSource = (src) => {
    setSourceFilter(src);
    if (src === 'all') onClearSourceFilter?.();
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-oai-gray-200/90 bg-white p-4 shadow-sm dark:border-oai-gray-800 dark:bg-oai-gray-900 sm:flex-row sm:items-center sm:justify-between">
        {/* View switch: Models vs Sources */}
        <div className="flex items-center gap-1 rounded-xl border border-oai-gray-200 bg-oai-gray-50 p-1 dark:border-oai-gray-800 dark:bg-oai-gray-950">
          <button
            type="button"
            onClick={() => setTab('models')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === 'models'
                ? 'bg-white text-oai-black shadow-sm dark:bg-oai-gray-800 dark:text-white'
                : 'text-oai-gray-500 hover:text-oai-black dark:text-oai-gray-400 dark:hover:text-white'
            }`}
          >
            <Cpu size={13} />
            <span>按模型 ({models.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('sources')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === 'sources'
                ? 'bg-white text-oai-black shadow-sm dark:bg-oai-gray-800 dark:text-white'
                : 'text-oai-gray-500 hover:text-oai-black dark:text-oai-gray-400 dark:hover:text-white'
            }`}
          >
            <Layers size={13} />
            <span>按来源 ({sources.length})</span>
          </button>
        </div>

        {/* Search & Sort */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-56 sm:flex-none">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-oai-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索模型或来源…"
              aria-label="搜索模型或来源"
              className="w-full rounded-xl border border-oai-gray-200 bg-oai-gray-50/70 py-1.5 pl-8 pr-7 text-xs text-oai-black placeholder:text-oai-gray-400 focus:border-emerald-500 focus:bg-white dark:border-oai-gray-700 dark:bg-oai-gray-950/60 dark:text-white dark:focus:border-emerald-400"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="清除搜索"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-oai-gray-400 hover:text-oai-gray-600"
              >
                <X size={13} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-oai-gray-200 bg-oai-gray-50/70 px-2.5 py-1.5 text-xs dark:border-oai-gray-700 dark:bg-oai-gray-950/60">
            <ArrowUpDown size={12} className="text-oai-gray-400" />
            <select
              aria-label="排序方式"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent text-xs font-medium text-oai-gray-700 dark:text-oai-gray-200"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id} className="bg-white dark:bg-oai-gray-900">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Source filter pills (in models tab) */}
      {tab === 'models' && sources.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleSelectSource('all')}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              sourceFilter === 'all'
                ? 'bg-emerald-600 text-white shadow-sm dark:bg-emerald-500 dark:text-oai-black'
                : 'border border-oai-gray-200 bg-white text-oai-gray-600 hover:border-oai-gray-300 dark:border-oai-gray-800 dark:bg-oai-gray-900 dark:text-oai-gray-300'
            }`}
          >
            全部来源 ({models.length})
          </button>
          {sources.map((src) => {
            const meta = getSourceMeta(src.source);
            const active = sourceFilter === src.source;
            return (
              <button
                key={src.source}
                type="button"
                onClick={() => handleSelectSource(src.source)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-oai-black text-white shadow-sm dark:bg-white dark:text-oai-black'
                    : 'border border-oai-gray-200 bg-white text-oai-gray-600 hover:border-oai-gray-300 dark:border-oai-gray-800 dark:bg-oai-gray-900 dark:text-oai-gray-300'
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: meta.color }} />
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Models List */}
      {tab === 'models' ? (
        filteredModels.length === 0 ? (
          <div className="rounded-2xl border border-oai-gray-200/90 bg-white py-14 text-center text-xs text-oai-gray-400 dark:border-oai-gray-800 dark:bg-oai-gray-900">
            没有匹配的模型记录
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
            {filteredModels.map((row) => {
              const meta = getSourceMeta(row.source);
              const share = totalTokens > 0 ? (Number(row.total_tokens) || 0) / totalTokens : 0;
              const hasBreakdown =
                (Number(row.input_tokens) || 0) +
                  (Number(row.output_tokens) || 0) +
                  (Number(row.cached_input_tokens) || 0) >
                0;
              const cachePool =
                (Number(row.input_tokens) || 0) +
                (Number(row.cached_input_tokens) || 0) +
                (Number(row.cache_creation_input_tokens) || 0);
              const cacheRate = cachePool > 0 ? (Number(row.cached_input_tokens) || 0) / cachePool : 0;

              return (
                <div
                  key={`${row.source}/${row.model}`}
                  className="flex flex-col justify-between rounded-2xl border border-oai-gray-200/90 bg-white p-4 shadow-sm transition-all hover:border-emerald-500/40 hover:shadow-md dark:border-oai-gray-800 dark:bg-oai-gray-900 dark:hover:border-emerald-500/40"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-oai-gray-100 px-2 py-0.5 text-[11px] font-medium text-oai-gray-700 dark:bg-oai-gray-800 dark:text-oai-gray-300">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: meta.color }} />
                        {meta.label}
                      </span>
                      <span className="font-mono text-[11px] font-medium text-oai-gray-400 dark:text-oai-gray-500">
                        {formatPercent(share)}
                      </span>
                    </div>

                    <div className="mt-2.5 truncate font-mono text-sm font-semibold text-oai-black dark:text-white" title={row.model}>
                      {row.model}
                    </div>

                    <div className="mt-3 flex items-baseline justify-between font-mono tabular-nums">
                      <div>
                        <span className="text-xl font-bold text-oai-black dark:text-white" title={formatNumber(row.total_tokens)}>
                          {formatTokens(row.total_tokens, compactNumbers)}
                        </span>
                        <span className="ml-1 text-[10px] text-oai-gray-400">tokens</span>
                      </div>
                      <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                        {formatUsd(row.cost_usd)}
                      </span>
                    </div>

                    {/* Share bar */}
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-oai-gray-100 dark:bg-oai-gray-800">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.max(2, share * 100)}%`, backgroundColor: meta.color }}
                      />
                    </div>
                  </div>

                  {/* Footer breakdown stats */}
                  <div className="mt-3.5 grid grid-cols-3 gap-2 border-t border-oai-gray-100 pt-3 font-mono text-[11px] tabular-nums dark:border-oai-gray-800/80">
                    <div>
                      <div className="font-sans text-[10px] text-oai-gray-400">均价 / 1M</div>
                      <div className="mt-0.5 font-medium text-oai-gray-700 dark:text-oai-gray-200">
                        {formatCostPerMillion(row.cost_usd, row.total_tokens)}
                      </div>
                    </div>
                    <div>
                      <div className="font-sans text-[10px] text-oai-gray-400">
                        {hasBreakdown ? '输入 / 输出' : '会话'}
                      </div>
                      <div className="mt-0.5 truncate font-medium text-oai-gray-700 dark:text-oai-gray-200">
                        {hasBreakdown
                          ? `${formatTokens(row.input_tokens, true)}/${formatTokens(row.output_tokens, true)}`
                          : formatNumber(row.conversation_count)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-sans text-[10px] text-oai-gray-400">
                        {cacheRate > 0 ? '缓存命中' : '会话数'}
                      </div>
                      <div className="mt-0.5 font-medium text-oai-gray-700 dark:text-oai-gray-200">
                        {cacheRate > 0 ? formatPercent(cacheRate) : formatNumber(row.conversation_count)}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        /* Sources Table / Cards */
        <div className="overflow-hidden rounded-2xl border border-oai-gray-200/90 bg-white shadow-sm dark:border-oai-gray-800 dark:bg-oai-gray-900">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="border-b border-oai-gray-100 bg-oai-gray-50/80 text-oai-gray-500 dark:border-oai-gray-800 dark:bg-oai-gray-950/60 dark:text-oai-gray-400">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">来源</th>
                  <th className="px-3 py-3 text-right font-medium">模型数</th>
                  <th className="px-3 py-3 text-right font-medium">输入</th>
                  <th className="px-3 py-3 text-right font-medium">输出</th>
                  <th className="px-3 py-3 text-right font-medium">缓存读</th>
                  <th className="px-3 py-3 text-right font-medium">总 Tokens</th>
                  <th className="px-3 py-3 text-right font-medium">占比</th>
                  <th className="px-4 py-3 text-right font-medium">估算费用</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-oai-gray-100 dark:divide-oai-gray-800/70">
                {sortedSources.map((src) => {
                  const meta = getSourceMeta(src.source);
                  const share = totalTokens > 0 ? (Number(src.total_tokens) || 0) / totalTokens : 0;
                  return (
                    <tr
                      key={src.source}
                      onClick={() => {
                        setSourceFilter(src.source);
                        setTab('models');
                      }}
                      className="cursor-pointer font-mono tabular-nums transition-colors hover:bg-oai-gray-50 dark:hover:bg-oai-gray-800/50"
                    >
                      <td className="px-4 py-3 font-sans">
                        <div className="flex items-center gap-2.5">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: meta.color }} />
                          <span className="font-semibold text-oai-black dark:text-white">{meta.label}</span>
                          <span className="font-mono text-[10px] text-oai-gray-400">{src.source}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right text-oai-gray-600 dark:text-oai-gray-300">{src.model_count || 1}</td>
                      <td className="px-3 py-3 text-right text-oai-gray-600 dark:text-oai-gray-300">{formatTokens(src.input_tokens, compactNumbers)}</td>
                      <td className="px-3 py-3 text-right text-oai-gray-600 dark:text-oai-gray-300">{formatTokens(src.output_tokens, compactNumbers)}</td>
                      <td className="px-3 py-3 text-right text-cyan-600 dark:text-cyan-400">{formatTokens(src.cached_input_tokens, compactNumbers)}</td>
                      <td className="px-3 py-3 text-right font-semibold text-oai-black dark:text-white">{formatTokens(src.total_tokens, compactNumbers)}</td>
                      <td className="px-3 py-3 text-right text-oai-gray-500">{formatPercent(share)}</td>
                      <td className="px-4 py-3 text-right font-semibold text-emerald-600 dark:text-emerald-400">{formatUsd(src.cost_usd)}</td>
                    </tr>
                  );
                })}
                {sortedSources.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center font-sans text-oai-gray-400">
                      暂无来源数据
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
