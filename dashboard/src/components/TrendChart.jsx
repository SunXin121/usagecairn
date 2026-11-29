import React, { useMemo, useState } from 'react';
import { TrendingUp, BarChart2, Layers } from 'lucide-react';
import {
  formatCompact,
  formatNumber,
  formatUsd,
  formatShortDate,
} from '../lib/format.js';

const METRICS = [
  { id: 'tokens', label: 'Tokens', field: 'total_tokens', color: '#10b981' },
  { id: 'cost', label: '费用 ($)', field: 'cost_usd', color: '#f59e0b' },
  { id: 'sessions', label: '会话数', field: 'conversation_count', color: '#3b82f6' },
];

const CHART_MODES = [
  { id: 'area', icon: TrendingUp, label: '趋势图' },
  { id: 'bar', icon: BarChart2, label: '柱状图' },
  { id: 'stacked', icon: Layers, label: '构成堆叠' },
];

const STACK_SERIES = [
  { key: 'input_tokens', label: '输入', color: 'var(--community-token-input)' },
  { key: 'cached_input_tokens', label: '缓存读', color: 'var(--community-token-cache-read)' },
  { key: 'cache_creation_input_tokens', label: '缓存写', color: 'var(--community-token-cache-write)' },
  { key: 'output_tokens', label: '输出', color: 'var(--community-token-output)' },
  { key: 'reasoning_output_tokens', label: '推理', color: 'var(--community-token-reasoning)' },
];

export function TrendChart({ rows = [] }) {
  const [metric, setMetric] = useState('tokens');
  const [mode, setMode] = useState('area');
  const [hoveredIdx, setHoveredIdx] = useState(null);

  // Show up to 60 days so bars/points stay crisp and readable.
  const points = useMemo(() => rows.slice(-60), [rows]);
  const activeMetric = METRICS.find((m) => m.id === metric) || METRICS[0];
  const effectiveMode = points.length === 1 && mode === 'area' ? 'bar' : mode;

  const { maxVal, yTicks } = useMemo(() => {
    if (!points.length) return { maxVal: 1, yTicks: [0, 1] };
    const values = points.map((row) => {
      if (effectiveMode === 'stacked') {
        const sumParts = STACK_SERIES.reduce((acc, s) => acc + (Number(row[s.key]) || 0), 0);
        return Math.max(sumParts, Number(row.total_tokens) || 0);
      }
      return Number(row[activeMetric.field]) || 0;
    });
    const rawMax = Math.max(...values, 0);
    const max = rawMax > 0 ? rawMax * 1.12 : 1;
    return {
      maxVal: max,
      yTicks: [0, max * 0.33, max * 0.66, max],
    };
  }, [points, activeMetric.field, effectiveMode]);

  const formatY = (val) => {
    if (effectiveMode === 'stacked' || metric === 'tokens') return formatCompact(val);
    if (metric === 'cost') return formatUsd(val);
    return formatCompact(val);
  };

  if (!points.length) {
    return (
      <div className="rounded-2xl border border-oai-gray-200/90 bg-white p-5 shadow-sm dark:border-oai-gray-800 dark:bg-oai-gray-900">
        <h2 className="text-sm font-semibold text-oai-black dark:text-white">每日用量趋势</h2>
        <div className="flex h-48 items-center justify-center text-xs text-oai-gray-400">
          该时间段暂无趋势数据
        </div>
      </div>
    );
  }

  // Coordinate space for responsive SVG
  const W = 720;
  const H = 220;
  const padL = 56;
  const padR = 16;
  const padT = 14;
  const padB = 28;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;

  const xFor = (i) => {
    if (points.length === 1) return padL + chartW / 2;
    if (effectiveMode === 'area') return padL + (i / (points.length - 1)) * chartW;
    const band = chartW / points.length;
    return padL + band * i + band / 2;
  };
  const yFor = (val) => padT + chartH - (Math.max(0, val) / maxVal) * chartH;

  const lineCoords = points.map((row, i) => {
    const val = Number(row[activeMetric.field]) || 0;
    return { x: xFor(i), y: yFor(val), val, row };
  });

  const polylineStr = lineCoords.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');
  const areaPath =
    lineCoords.length > 1
      ? `M ${lineCoords[0].x.toFixed(1)},${(padT + chartH).toFixed(1)} ` +
        lineCoords.map((pt) => `L ${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ') +
        ` L ${lineCoords[lineCoords.length - 1].x.toFixed(1)},${(padT + chartH).toFixed(1)} Z`
      : '';

  const barWidth = Math.max(4, Math.min(28, (chartW / points.length) * 0.64));

  // Choose ~6 evenly spaced X-axis labels
  const xLabelIndices = [];
  if (points.length <= 7) {
    for (let i = 0; i < points.length; i += 1) xLabelIndices.push(i);
  } else {
    const step = Math.ceil((points.length - 1) / 5);
    for (let i = 0; i < points.length; i += step) xLabelIndices.push(i);
    if (xLabelIndices[xLabelIndices.length - 1] !== points.length - 1) {
      xLabelIndices.push(points.length - 1);
    }
  }

  const hovered = hoveredIdx !== null && points[hoveredIdx] ? points[hoveredIdx] : null;
  const hoveredX = hoveredIdx !== null ? xFor(hoveredIdx) : 0;

  return (
    <div className="rounded-2xl border border-oai-gray-200/90 bg-white p-5 shadow-sm dark:border-oai-gray-800 dark:bg-oai-gray-900">
      {/* Header & Controls */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-oai-black dark:text-white">每日用量趋势</h2>
          <p className="mt-0.5 text-[11px] text-oai-gray-400 dark:text-oai-gray-500">
            {rows.length > 60 ? `展示最近 60 个活跃日（共 ${rows.length} 天）` : `共 ${points.length} 天记录 · 悬停查看单日详情`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Metric pills (hidden in stacked mode since stacked is always token breakdown) */}
          {effectiveMode !== 'stacked' && (
            <div className="flex items-center rounded-lg border border-oai-gray-200 bg-oai-gray-50 p-0.5 text-xs dark:border-oai-gray-800 dark:bg-oai-gray-950">
              {METRICS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMetric(m.id)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    metric === m.id
                      ? 'bg-white text-oai-black shadow-sm dark:bg-oai-gray-800 dark:text-white'
                      : 'text-oai-gray-500 hover:text-oai-black dark:text-oai-gray-400 dark:hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}

          {/* Chart mode toggle */}
          <div className="flex items-center rounded-lg border border-oai-gray-200 bg-oai-gray-50 p-0.5 dark:border-oai-gray-800 dark:bg-oai-gray-950">
            {CHART_MODES.map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                title={label}
                aria-label={label}
                className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                  mode === id
                    ? 'bg-white text-emerald-600 shadow-sm dark:bg-oai-gray-800 dark:text-emerald-400'
                    : 'text-oai-gray-500 hover:text-oai-black dark:text-oai-gray-400 dark:hover:text-white'
                }`}
              >
                <Icon size={13} />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stacked Legend */}
      {effectiveMode === 'stacked' && (
        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-oai-gray-500 dark:text-oai-gray-400">
          {STACK_SERIES.map((s) => (
            <span key={s.key} className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
      )}

      {/* SVG Canvas + Tooltip */}
      <div className="relative" onMouseLeave={() => setHoveredIdx(null)}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-56 w-full select-none overflow-visible"
          role="img"
          aria-label="每日用量趋势"
        >
          <defs>
            <linearGradient id="trendAreaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={activeMetric.color} stopOpacity="0.28" />
              <stop offset="100%" stopColor={activeMetric.color} stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal gridlines & Y ticks */}
          {yTicks.map((tick, idx) => {
            const y = yFor(tick);
            return (
              <g key={idx}>
                <line
                  x1={padL}
                  y1={y}
                  x2={W - padR}
                  y2={y}
                  stroke="currentColor"
                  strokeDasharray={idx === 0 ? undefined : '3 3'}
                  className={idx === 0 ? 'text-oai-gray-200 dark:text-oai-gray-800' : 'text-oai-gray-100 dark:text-oai-gray-800/70'}
                />
                <text
                  x={padL - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className="fill-oai-gray-400 font-mono text-[10px] dark:fill-oai-gray-500"
                >
                  {formatY(tick)}
                </text>
              </g>
            );
          })}

          {/* Area/Line mode */}
          {effectiveMode === 'area' && (
            <>
              {areaPath && <path d={areaPath} fill="url(#trendAreaFill)" />}
              <polyline
                points={polylineStr}
                fill="none"
                stroke={activeMetric.color}
                strokeWidth="2.2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {lineCoords.map((pt, i) => (
                <circle
                  key={pt.row.day}
                  cx={pt.x}
                  cy={pt.y}
                  r={hoveredIdx === i ? 5 : points.length <= 20 ? 2.6 : 0}
                  fill={activeMetric.color}
                  stroke="white"
                  strokeWidth={hoveredIdx === i ? 2 : 1}
                  className="transition-all dark:stroke-oai-gray-900"
                />
              ))}
            </>
          )}

          {/* Single Metric Bar mode */}
          {effectiveMode === 'bar' &&
            lineCoords.map((pt, i) => {
              const barH = Math.max(2, padT + chartH - pt.y);
              const isHovered = hoveredIdx === i;
              return (
                <rect
                  key={pt.row.day}
                  x={pt.x - barWidth / 2}
                  y={pt.y}
                  width={barWidth}
                  height={barH}
                  rx={Math.min(4, barWidth / 3)}
                  fill={activeMetric.color}
                  opacity={hoveredIdx === null || isHovered ? 0.9 : 0.4}
                  className="transition-opacity duration-150"
                />
              );
            })}

          {/* Stacked Token Breakdown Bar mode */}
          {effectiveMode === 'stacked' &&
            points.map((row, i) => {
              const cx = xFor(i);
              let cursorY = padT + chartH;
              const isHovered = hoveredIdx === i;
              return (
                <g key={row.day} opacity={hoveredIdx === null || isHovered ? 1 : 0.45} className="transition-opacity">
                  {STACK_SERIES.map((series) => {
                    const val = Number(row[series.key]) || 0;
                    if (val <= 0) return null;
                    const segH = (val / maxVal) * chartH;
                    cursorY -= segH;
                    return (
                      <rect
                        key={series.key}
                        x={cx - barWidth / 2}
                        y={cursorY}
                        width={barWidth}
                        height={Math.max(1, segH)}
                        fill={series.color}
                      />
                    );
                  })}
                </g>
              );
            })}

          {/* Hover crosshair */}
          {hoveredIdx !== null && (
            <line
              x1={hoveredX}
              y1={padT}
              x2={hoveredX}
              y2={padT + chartH}
              stroke="currentColor"
              strokeDasharray="3 3"
              className="text-oai-gray-300 dark:text-oai-gray-600"
            />
          )}

          {/* X-axis labels */}
          {xLabelIndices.map((idx) => (
            <text
              key={idx}
              x={xFor(idx)}
              y={H - 6}
              textAnchor="middle"
              className="fill-oai-gray-400 font-mono text-[10px] dark:fill-oai-gray-500"
            >
              {formatShortDate(points[idx].day)}
            </text>
          ))}

          {/* Invisible hover hit zones */}
          {points.map((row, i) => {
            const band = chartW / points.length;
            const x = effectiveMode === 'area' && points.length > 1
              ? xFor(i) - chartW / (2 * (points.length - 1))
              : padL + band * i;
            const w = effectiveMode === 'area' && points.length > 1
              ? chartW / (points.length - 1)
              : band;
            return (
              <rect
                key={`hit-${row.day}`}
                x={Math.max(padL, x)}
                y={padT}
                width={Math.max(4, w)}
                height={chartH}
                fill="transparent"
                onMouseEnter={() => setHoveredIdx(i)}
                onClick={() => setHoveredIdx(i)}
                className="cursor-crosshair"
              />
            );
          })}
        </svg>

        {/* Floating Tooltip */}
        {hovered && (
          <div
            className="pointer-events-none absolute top-2 z-20 w-52 rounded-xl border border-oai-gray-200 bg-white/95 p-3 text-xs shadow-lg backdrop-blur dark:border-oai-gray-700 dark:bg-oai-gray-900/95"
            style={{
              left: hoveredX > W * 0.58 ? 'auto' : `min(calc(${(hoveredX / W) * 100}% + 12px), calc(100% - 216px))`,
              right: hoveredX > W * 0.58 ? `min(calc(${((W - hoveredX) / W) * 100}% + 12px), calc(100% - 216px))` : 'auto',
            }}
          >
            <div className="mb-1.5 flex items-center justify-between border-b border-oai-gray-100 pb-1.5 font-mono text-[11px] font-semibold text-oai-black dark:border-oai-gray-800 dark:text-white">
              <span>{hovered.day}</span>
              <span className="text-emerald-600 dark:text-emerald-400">{formatUsd(hovered.cost_usd)}</span>
            </div>
            <div className="space-y-1 font-mono text-[11px] tabular-nums">
              <div className="flex justify-between">
                <span className="font-sans text-oai-gray-500">总 Tokens</span>
                <span className="font-semibold text-oai-black dark:text-white">{formatNumber(hovered.total_tokens)}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans text-oai-gray-500">输入 / 输出</span>
                <span className="text-oai-gray-700 dark:text-oai-gray-300">
                  {formatCompact(hovered.input_tokens)} / {formatCompact(hovered.output_tokens)}
                </span>
              </div>
              {(Number(hovered.cached_input_tokens) > 0 || Number(hovered.cache_creation_input_tokens) > 0) && (
                <div className="flex justify-between">
                  <span className="font-sans text-oai-gray-500">缓存读 / 写</span>
                  <span className="text-cyan-600 dark:text-cyan-400">
                    {formatCompact(hovered.cached_input_tokens)} / {formatCompact(hovered.cache_creation_input_tokens)}
                  </span>
                </div>
              )}
              {Number(hovered.reasoning_output_tokens) > 0 && (
                <div className="flex justify-between">
                  <span className="font-sans text-oai-gray-500">推理 Tokens</span>
                  <span className="text-red-500 dark:text-red-400">{formatCompact(hovered.reasoning_output_tokens)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="font-sans text-oai-gray-500">会话次数</span>
                <span className="text-oai-gray-700 dark:text-oai-gray-300">{formatNumber(hovered.conversation_count)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
