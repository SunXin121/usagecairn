import React, { useMemo, useState } from 'react';
import { formatCompact, formatUsd } from '../lib/format.js';

const LEVEL_CLASSES = [
  'bg-oai-gray-100 dark:bg-oai-gray-800/80',
  'bg-emerald-200 dark:bg-emerald-900/70',
  'bg-emerald-400 dark:bg-emerald-700',
  'bg-emerald-500 dark:bg-emerald-500',
  'bg-emerald-700 dark:bg-emerald-300',
];

export function ActivityHeatmap({ rows = [], range }) {
  const [hovered, setHovered] = useState(null);

  const cells = useMemo(() => {
    const byDay = new Map(rows.map((r) => [r.day, r]));
    // Build a continuous grid ending at range.to, covering up to 84 days (12 weeks)
    const endMs = Date.parse(`${range.to}T00:00:00Z`);
    const startMs = Date.parse(`${range.from}T00:00:00Z`);
    if (!Number.isFinite(endMs) || !Number.isFinite(startMs)) return [];
    const span = Math.min(84, Math.max(7, Math.round((endMs - startMs) / 86400000) + 1));
    const list = [];
    let maxTokens = 0;
    for (let i = span - 1; i >= 0; i -= 1) {
      const day = new Date(endMs - i * 86400000).toISOString().slice(0, 10);
      const record = byDay.get(day);
      const tokens = Number(record?.total_tokens) || 0;
      if (tokens > maxTokens) maxTokens = tokens;
      list.push({ day, tokens, cost: Number(record?.cost_usd) || 0, sessions: Number(record?.conversation_count) || 0 });
    }
    return list.map((cell) => {
      let level = 0;
      if (cell.tokens > 0 && maxTokens > 0) {
        const ratio = cell.tokens / maxTokens;
        if (ratio > 0.75) level = 4;
        else if (ratio > 0.45) level = 3;
        else if (ratio > 0.18) level = 2;
        else level = 1;
      }
      return { ...cell, level };
    });
  }, [rows, range.from, range.to]);

  if (cells.length < 7) return null;

  return (
    <div className="rounded-2xl border border-oai-gray-200/90 bg-white p-5 shadow-sm dark:border-oai-gray-800 dark:bg-oai-gray-900">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-oai-black dark:text-white">活跃热力图</h2>
          <p className="mt-0.5 text-[11px] text-oai-gray-400 dark:text-oai-gray-500">
            {hovered
              ? `${hovered.day} · ${formatCompact(hovered.tokens)} Tokens · ${formatUsd(hovered.cost)}`
              : `最近 ${cells.length} 天每日活跃强度`}
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-oai-gray-400">
          <span>低</span>
          {LEVEL_CLASSES.map((cls, i) => (
            <span key={i} className={`h-2.5 w-2.5 rounded-[3px] ${cls}`} />
          ))}
          <span>高</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5" onMouseLeave={() => setHovered(null)}>
        {cells.map((cell) => (
          <button
            key={cell.day}
            type="button"
            onMouseEnter={() => setHovered(cell)}
            onFocus={() => setHovered(cell)}
            aria-label={`${cell.day}: ${formatCompact(cell.tokens)} tokens`}
            className={`h-3.5 w-3.5 rounded-[3px] transition-transform hover:scale-125 ${LEVEL_CLASSES[cell.level]}`}
          />
        ))}
      </div>
    </div>
  );
}
