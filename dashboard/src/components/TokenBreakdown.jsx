import React, { useState } from 'react';
import { formatTokens, formatNumber, formatPercent } from '../lib/format.js';

const SEGMENTS = [
  { key: 'input', label: '输入 Tokens', color: 'var(--community-token-input)', desc: '新发送的上下文与提示词' },
  { key: 'cacheRead', label: '缓存读取', color: 'var(--community-token-cache-read)', desc: '命中缓存的高性价比输入' },
  { key: 'cacheWrite', label: '缓存写入', color: 'var(--community-token-cache-write)', desc: '首次写入提示词缓存' },
  { key: 'output', label: '输出 Tokens', color: 'var(--community-token-output)', desc: '模型生成的回复内容' },
  { key: 'reasoning', label: '推理 Tokens', color: 'var(--community-token-reasoning)', desc: '深度思考 / 思维链消耗' },
];

export function TokenBreakdown({ insights, compactNumbers }) {
  const [activeKey, setActiveKey] = useState(null);

  const items = SEGMENTS.map((seg) => ({
    ...seg,
    value: Number(insights[seg.key]) || 0,
  }));
  const sum = items.reduce((acc, item) => acc + item.value, 0);

  // Donut SVG geometry
  const size = 148;
  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let offset = 0;
  const arcs = items
    .filter((item) => item.value > 0)
    .map((item) => {
      const ratio = sum > 0 ? item.value / sum : 0;
      const dash = ratio * circumference;
      const arc = {
        ...item,
        ratio,
        dashArray: `${Math.max(0, dash - 1.5)} ${circumference}`,
        dashOffset: -offset,
      };
      offset += dash;
      return arc;
    });

  const activeItem = activeKey ? items.find((i) => i.key === activeKey) : null;

  return (
    <div className="flex flex-col rounded-2xl border border-oai-gray-200/90 bg-white p-5 shadow-sm dark:border-oai-gray-800 dark:bg-oai-gray-900">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-oai-black dark:text-white">Token 构成分析</h2>
          <p className="mt-0.5 text-[11px] text-oai-gray-400 dark:text-oai-gray-500">
            按输入、输出、缓存与推理细分
          </p>
        </div>
        {insights.cacheHitRate > 0 && (
          <span className="rounded-full bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-cyan-700 dark:text-cyan-300">
            缓存命中 {formatPercent(insights.cacheHitRate)}
          </span>
        )}
      </div>

      {sum === 0 ? (
        <div className="flex flex-1 items-center justify-center py-10 text-xs text-oai-gray-400">
          暂无 Token 构成明细
        </div>
      ) : (
        <div className="flex flex-col items-center gap-6 sm:flex-row">
          {/* Donut Ring */}
          <div className="relative shrink-0">
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                className="text-oai-gray-100 dark:text-oai-gray-800"
              />
              {arcs.map((arc) => (
                <circle
                  key={arc.key}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={arc.color}
                  strokeWidth={activeKey === arc.key ? strokeWidth + 3 : strokeWidth}
                  strokeDasharray={arc.dashArray}
                  strokeDashoffset={arc.dashOffset}
                  opacity={activeKey && activeKey !== arc.key ? 0.35 : 1}
                  className="cursor-pointer transition-all duration-200"
                  onMouseEnter={() => setActiveKey(arc.key)}
                  onMouseLeave={() => setActiveKey(null)}
                />
              ))}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[10px] font-medium text-oai-gray-400 dark:text-oai-gray-500">
                {activeItem ? activeItem.label : '细分合计'}
              </span>
              <span className="mt-0.5 font-mono text-sm font-bold tabular-nums text-oai-black dark:text-white">
                {formatTokens(activeItem ? activeItem.value : sum, compactNumbers)}
              </span>
              {activeItem && (
                <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400">
                  {formatPercent(activeItem.value / sum)}
                </span>
              )}
            </div>
          </div>

          {/* Breakdown list */}
          <div className="w-full flex-1 space-y-2.5">
            {items.map((item) => {
              const ratio = sum > 0 ? item.value / sum : 0;
              const isHighlighted = activeKey === item.key;
              return (
                <div
                  key={item.key}
                  onMouseEnter={() => setActiveKey(item.key)}
                  onMouseLeave={() => setActiveKey(null)}
                  className={`rounded-lg px-2 py-1.5 transition-colors ${
                    isHighlighted ? 'bg-oai-gray-50 dark:bg-oai-gray-800/70' : ''
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-medium text-oai-gray-700 dark:text-oai-gray-200">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
                      {item.label}
                    </span>
                    <div className="flex items-center gap-2.5 font-mono tabular-nums">
                      <span
                        className="font-semibold text-oai-black dark:text-white"
                        title={formatNumber(item.value)}
                      >
                        {formatTokens(item.value, compactNumbers)}
                      </span>
                      <span className="w-11 text-right text-[11px] text-oai-gray-400 dark:text-oai-gray-500">
                        {formatPercent(ratio)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-oai-gray-100 dark:bg-oai-gray-800">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${Math.max(item.value > 0 ? 1.5 : 0, ratio * 100)}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
