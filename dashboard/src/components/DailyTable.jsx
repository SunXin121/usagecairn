import React, { useMemo, useState } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown, Download, Search, X } from 'lucide-react';
import { formatNumber, formatUsd, exportDailyCsv } from '../lib/format.js';

const COLUMNS = [
  { key: 'day', label: '日期', align: 'left' },
  { key: 'input_tokens', label: '输入', align: 'right' },
  { key: 'output_tokens', label: '输出', align: 'right' },
  { key: 'cached_input_tokens', label: '缓存读', align: 'right' },
  { key: 'cache_creation_input_tokens', label: '缓存写', align: 'right' },
  { key: 'reasoning_output_tokens', label: '推理', align: 'right' },
  { key: 'conversation_count', label: '会话', align: 'right' },
  { key: 'total_tokens', label: '合计', align: 'right' },
  { key: 'cost_usd', label: '费用', align: 'right' },
];

export function DailyTable({ rows = [], range, compact = false, onViewAll }) {
  const [sortKey, setSortKey] = useState('day');
  const [sortDir, setSortDir] = useState('desc');
  const [query, setQuery] = useState('');

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const sortedRows = useMemo(() => {
    const q = query.trim();
    const filtered = q ? rows.filter((row) => String(row.day || '').includes(q)) : rows;
    return [...filtered].sort((a, b) => {
      if (sortKey === 'day') {
        const cmp = String(a.day || '').localeCompare(String(b.day || ''));
        return sortDir === 'desc' ? -cmp : cmp;
      }
      const diff = (Number(a[sortKey]) || 0) - (Number(b[sortKey]) || 0);
      return sortDir === 'desc' ? -diff : diff;
    });
  }, [rows, sortKey, sortDir, query]);

  const displayedRows = compact ? sortedRows.slice(0, 10) : sortedRows;

  const totals = useMemo(() => {
    const acc = {
      input_tokens: 0,
      output_tokens: 0,
      cached_input_tokens: 0,
      cache_creation_input_tokens: 0,
      reasoning_output_tokens: 0,
      conversation_count: 0,
      total_tokens: 0,
      cost_usd: 0,
    };
    for (const row of sortedRows) {
      for (const key of Object.keys(acc)) {
        acc[key] += Number(row[key]) || 0;
      }
    }
    return acc;
  }, [sortedRows]);

  const maxTokens = useMemo(
    () => Math.max(...rows.map((r) => Number(r.total_tokens) || 0), 1),
    [rows]
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-oai-gray-200/90 bg-white shadow-sm dark:border-oai-gray-800 dark:bg-oai-gray-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-oai-gray-100 px-5 py-3.5 dark:border-oai-gray-800">
        <div>
          <h2 className="text-sm font-semibold text-oai-black dark:text-white">每日明细</h2>
          <p className="mt-0.5 text-[11px] text-oai-gray-400 dark:text-oai-gray-500">
            {sortedRows.length > 0 ? `共 ${sortedRows.length} 天记录 · 点击列头可排序` : '按自然日汇总的用量账本'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!compact && rows.length > 0 && (
            <div className="relative">
              <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-oai-gray-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="筛选日期 (如 2026-11)"
                aria-label="筛选日期"
                className="w-44 rounded-lg border border-oai-gray-200 bg-oai-gray-50/70 py-1.5 pl-7 pr-6 font-mono text-[11px] text-oai-black placeholder:font-sans placeholder:text-oai-gray-400 focus:border-emerald-500 focus:bg-white dark:border-oai-gray-700 dark:bg-oai-gray-950/60 dark:text-white"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="清除日期筛选"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-oai-gray-400 hover:text-oai-gray-600"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          )}

          {rows.length > 0 && range && (
            <button
              type="button"
              onClick={() => exportDailyCsv(sortedRows, range)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-oai-gray-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-oai-gray-600 transition-colors hover:border-oai-gray-300 hover:text-oai-black dark:border-oai-gray-700 dark:bg-oai-gray-900 dark:text-oai-gray-300 dark:hover:border-oai-gray-600 dark:hover:text-white"
            >
              <Download size={12} />
              <span>导出 CSV</span>
            </button>
          )}

          {compact && rows.length > 10 && onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
            >
              查看全部 {rows.length} 天 →
            </button>
          )}
        </div>
      </div>

      <div className={`${compact ? 'max-h-[420px]' : 'max-h-[620px]'} overflow-auto`}>
        <table className="w-full text-xs">
          <thead className="sticky top-0 z-10 bg-oai-gray-50/95 text-oai-gray-500 backdrop-blur dark:bg-oai-gray-950/95 dark:text-oai-gray-400">
            <tr>
              {COLUMNS.map((col) => {
                const isSorted = sortKey === col.key;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    className={`whitespace-nowrap px-3.5 py-2.5 font-medium ${col.align === 'left' ? 'text-left' : 'text-right'}`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSort(col.key)}
                      className={`inline-flex items-center gap-1 transition-colors hover:text-oai-black dark:hover:text-white ${
                        isSorted ? 'text-emerald-600 dark:text-emerald-400' : ''
                      }`}
                    >
                      <span>{col.label}</span>
                      {isSorted ? (
                        sortDir === 'desc' ? <ArrowDown size={11} /> : <ArrowUp size={11} />
                      ) : (
                        <ArrowUpDown size={11} className="opacity-35" />
                      )}
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-oai-gray-100 dark:divide-oai-gray-800/60">
            {displayedRows.map((row) => {
              const barPct = Math.max(2, ((Number(row.total_tokens) || 0) / maxTokens) * 100);
              return (
                <tr
                  key={row.day}
                  className="font-mono tabular-nums transition-colors hover:bg-oai-gray-50/90 dark:hover:bg-oai-gray-800/40"
                >
                  <td className="whitespace-nowrap px-3.5 py-2.5 text-left">
                    <div className="font-medium text-oai-black dark:text-white">{row.day}</div>
                    <div className="mt-1 h-1 w-20 overflow-hidden rounded-full bg-oai-gray-100 dark:bg-oai-gray-800">
                      <div className="h-full rounded-full bg-emerald-500/70" style={{ width: `${barPct}%` }} />
                    </div>
                  </td>
                  <td className="px-3.5 py-2.5 text-right text-oai-gray-600 dark:text-oai-gray-300">{formatNumber(row.input_tokens)}</td>
                  <td className="px-3.5 py-2.5 text-right text-oai-gray-600 dark:text-oai-gray-300">{formatNumber(row.output_tokens)}</td>
                  <td className="px-3.5 py-2.5 text-right text-cyan-700 dark:text-cyan-400">{formatNumber(row.cached_input_tokens)}</td>
                  <td className="px-3.5 py-2.5 text-right text-oai-gray-500 dark:text-oai-gray-400">{formatNumber(row.cache_creation_input_tokens)}</td>
                  <td className="px-3.5 py-2.5 text-right text-oai-gray-500 dark:text-oai-gray-400">{formatNumber(row.reasoning_output_tokens)}</td>
                  <td className="px-3.5 py-2.5 text-right text-oai-gray-500 dark:text-oai-gray-400">{formatNumber(row.conversation_count)}</td>
                  <td className="px-3.5 py-2.5 text-right font-semibold text-oai-black dark:text-white">{formatNumber(row.total_tokens)}</td>
                  <td className="px-3.5 py-2.5 text-right font-semibold text-emerald-600 dark:text-emerald-400">{formatUsd(row.cost_usd)}</td>
                </tr>
              );
            })}
            {!displayedRows.length && (
              <tr>
                <td colSpan={COLUMNS.length} className="px-4 py-12 text-center font-sans text-oai-gray-400">
                  该时间段暂无数据
                </td>
              </tr>
            )}
          </tbody>

          {sortedRows.length > 1 && (
            <tfoot className="sticky bottom-0 border-t-2 border-oai-gray-200 bg-oai-gray-50/95 font-mono text-xs font-semibold tabular-nums backdrop-blur dark:border-oai-gray-700 dark:bg-oai-gray-950/95">
              <tr>
                <td className="px-3.5 py-2.5 text-left font-sans text-oai-gray-700 dark:text-oai-gray-200">
                  合计 ({sortedRows.length} 天)
                </td>
                <td className="px-3.5 py-2.5 text-right text-oai-gray-700 dark:text-oai-gray-200">{formatNumber(totals.input_tokens)}</td>
                <td className="px-3.5 py-2.5 text-right text-oai-gray-700 dark:text-oai-gray-200">{formatNumber(totals.output_tokens)}</td>
                <td className="px-3.5 py-2.5 text-right text-cyan-700 dark:text-cyan-400">{formatNumber(totals.cached_input_tokens)}</td>
                <td className="px-3.5 py-2.5 text-right text-oai-gray-600 dark:text-oai-gray-300">{formatNumber(totals.cache_creation_input_tokens)}</td>
                <td className="px-3.5 py-2.5 text-right text-oai-gray-600 dark:text-oai-gray-300">{formatNumber(totals.reasoning_output_tokens)}</td>
                <td className="px-3.5 py-2.5 text-right text-oai-gray-600 dark:text-oai-gray-300">{formatNumber(totals.conversation_count)}</td>
                <td className="px-3.5 py-2.5 text-right text-oai-black dark:text-white">{formatNumber(totals.total_tokens)}</td>
                <td className="px-3.5 py-2.5 text-right text-emerald-600 dark:text-emerald-400">{formatUsd(totals.cost_usd)}</td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
