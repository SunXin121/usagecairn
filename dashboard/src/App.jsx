import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  RefreshCw,
  Download,
  Globe,
  Clock,
  ArrowRight,
  AlertCircle,
  KeyRound,
  Calendar,
} from 'lucide-react';
import {
  SESSION_KEY_STORAGE,
  PERIODS,
  browserTimeZone,
  fetchUsage,
  rangeFor,
  today,
  daysAgo,
  thisMonthRange,
  lastMonthRange,
  readStoredKey,
  persistKey,
  clearStoredKey,
  readPrefs,
  writePrefs,
} from './lib/api.js';
import {
  deriveSources,
  computeInsights,
  getSourceMeta,
  formatTokens,
  formatUsd,
  formatPercent,
  formatTimeStamp,
  exportUsageJson,
} from './lib/format.js';
import { AuthScreen } from './components/AuthScreen.jsx';
import { Sidebar, MobileBottomNav, NAV_ITEMS } from './components/Sidebar.jsx';
import { KpiCards } from './components/KpiCards.jsx';
import { TrendChart } from './components/TrendChart.jsx';
import { TokenBreakdown } from './components/TokenBreakdown.jsx';
import { SourceBreakdown } from './components/SourceBreakdown.jsx';
import { ActivityHeatmap } from './components/ActivityHeatmap.jsx';
import { ModelsView } from './components/ModelsView.jsx';
import { DailyTable } from './components/DailyTable.jsx';
import { SettingsView } from './components/SettingsView.jsx';

export { fetchUsage, browserTimeZone };

function TopModelsPreview({ models = [], totalTokens, compactNumbers, onViewAll }) {
  if (!models.length) return null;
  const shown = models.slice(0, 8);
  return (
    <div className="rounded-2xl border border-oai-gray-200/90 bg-white p-5 shadow-sm dark:border-oai-gray-800 dark:bg-oai-gray-900">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-oai-black dark:text-white">热门模型</h2>
          <p className="mt-0.5 text-[11px] text-oai-gray-400 dark:text-oai-gray-500">
            按总 Token 消耗排序 · 共 {models.length} 个模型
          </p>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
        >
          <span>查看全部</span>
          <ArrowRight size={12} />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((row) => {
          const meta = getSourceMeta(row.source);
          const share = totalTokens > 0 ? (Number(row.total_tokens) || 0) / totalTokens : 0;
          return (
            <div
              key={`${row.source}/${row.model}`}
              className="group min-w-0 rounded-xl border border-oai-gray-200/80 bg-oai-gray-50/40 p-3.5 transition-all hover:border-emerald-500/40 hover:bg-white hover:shadow-sm dark:border-oai-gray-800 dark:bg-oai-gray-950/40 dark:hover:border-emerald-500/40 dark:hover:bg-oai-gray-900"
            >
              <div className="mb-1.5 flex items-center justify-between gap-1.5">
                <span className="flex min-w-0 items-center gap-1.5">
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: meta.color }} />
                  <span className="truncate text-[11px] font-medium text-oai-gray-500 dark:text-oai-gray-400">
                    {meta.label}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-[10px] text-oai-gray-400">
                  {formatPercent(share)}
                </span>
              </div>
              <div className="truncate font-mono text-xs font-semibold text-oai-black dark:text-white" title={row.model}>
                {row.model}
              </div>
              <div className="mt-2 flex items-baseline justify-between font-mono text-xs tabular-nums">
                <span className="font-semibold text-oai-gray-800 dark:text-oai-gray-200">
                  {formatTokens(row.total_tokens, compactNumbers)}
                </span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {formatUsd(row.cost_usd)}
                </span>
              </div>
              <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-oai-gray-200/70 dark:bg-oai-gray-800">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(3, share * 100)}%`, backgroundColor: meta.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function App() {
  const initialAuth = useMemo(() => readStoredKey(), []);
  const [key, setKey] = useState(initialAuth.key);
  const [remembered, setRemembered] = useState(initialAuth.remembered);
  const [prefs, setPrefs] = useState(() => readPrefs());
  const [period, setPeriod] = useState('month');
  const [customFrom, setCustomFrom] = useState(() => daysAgo(29));
  const [customTo, setCustomTo] = useState(() => today());
  const [view, setView] = useState('dashboard');
  const [selectedSource, setSelectedSource] = useState('all');
  const [usage, setUsage] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const requestId = useRef(0);

  const range = useMemo(() => rangeFor(period, customFrom, customTo), [period, customFrom, customTo]);
  const sources = useMemo(() => deriveSources(usage), [usage]);
  const insights = useMemo(() => computeInsights(usage), [usage]);

  const refresh = useCallback(async () => {
    if (!key) return;
    const current = ++requestId.current;
    setLoading(true);
    try {
      const data = await fetchUsage(key, range.from, range.to);
      if (current === requestId.current && window.sessionStorage.getItem(SESSION_KEY_STORAGE) === key) {
        setUsage(data);
        setError('');
        setLastUpdated(new Date());
      }
    } catch (e) {
      if (current === requestId.current && window.sessionStorage.getItem(SESSION_KEY_STORAGE) === key) {
        setError(e.message);
        setUsage(null);
      }
    } finally {
      if (current === requestId.current) setLoading(false);
    }
  }, [key, range.from, range.to]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!key || !prefs.autoRefreshMs) return undefined;
    const id = window.setInterval(() => {
      void refresh();
    }, prefs.autoRefreshMs);
    return () => window.clearInterval(id);
  }, [key, prefs.autoRefreshMs, refresh]);

  const handleSignOut = () => {
    requestId.current += 1;
    clearStoredKey();
    setKey('');
    setRemembered(false);
    setUsage(null);
    setError('');
    setLoading(false);
    setLastUpdated(null);
    setView('dashboard');
  };

  const handleConnect = (draftKey, remember) => {
    const cleaned = String(draftKey || '').trim();
    if (!cleaned) {
      setError('请输入访问密钥');
      return;
    }
    requestId.current += 1;
    persistKey(cleaned, remember);
    setKey(cleaned);
    setRemembered(remember);
    setUsage(null);
    setError('');
  };

  const handleToggleRemember = () => {
    if (!key) return;
    const next = !remembered;
    persistKey(key, next);
    setRemembered(next);
  };

  const handleUpdatePrefs = (nextPrefs) => {
    setPrefs(nextPrefs);
    writePrefs(nextPrefs);
  };

  const handleInspectSource = (source) => {
    setSelectedSource(source);
    setView('models');
  };

  const applyCustomPreset = (presetRange) => {
    setCustomFrom(presetRange.from);
    setCustomTo(presetRange.to);
    setPeriod('custom');
  };

  if (!key) {
    return (
      <div className="fixed inset-0 overflow-auto bg-oai-gray-50 font-sans text-oai-black dark:bg-oai-gray-950 dark:text-oai-white">
        <AuthScreen onConnect={handleConnect} error={error} loading={loading} />
      </div>
    );
  }

  const activeNav = NAV_ITEMS.find((item) => item.id === view) || NAV_ITEMS[0];
  const tz = usage?.tz || browserTimeZone();

  return (
    <div className="fixed inset-0 flex bg-oai-gray-50 font-sans text-oai-black dark:bg-oai-gray-950 dark:text-oai-white">
      <Sidebar
        view={view}
        setView={setView}
        accessKey={key}
        onSignOut={handleSignOut}
        autoRefreshMs={prefs.autoRefreshMs}
      />

      <div className="flex min-w-0 flex-1 flex-col lg:py-2.5 lg:pr-3">
        <main className="flex min-h-0 flex-1 flex-col overflow-hidden bg-white dark:bg-oai-gray-900 lg:rounded-2xl lg:border lg:border-oai-gray-200/90 lg:shadow-sm lg:dark:border-oai-gray-800">
          {/* Top Header */}
          <header className="shrink-0 border-b border-oai-gray-200/80 bg-white/90 px-4 py-3.5 backdrop-blur dark:border-oai-gray-800 dark:bg-oai-gray-900/90 sm:px-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Left: Title & metadata */}
              <div className="flex items-center gap-3">
                <img src="/app-icon.png" alt="" width="24" height="24" className="rounded-md lg:hidden" />
                <div>
                  <h1 className="text-base font-bold tracking-tight text-oai-black dark:text-white sm:text-lg">
                    {activeNav.label}
                  </h1>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-oai-gray-400 dark:text-oai-gray-500">
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Globe size={11} />
                      {tz}
                    </span>
                    {lastUpdated && (
                      <span className="hidden items-center gap-1 font-mono sm:inline-flex">
                        <Clock size={11} />
                        更新于 {formatTimeStamp(lastUpdated)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: Time range tabs + actions */}
              <div className="flex flex-wrap items-center gap-2">
                {view !== 'settings' && (
                  <div
                    className="flex items-center gap-0.5 overflow-x-auto rounded-xl border border-oai-gray-200 bg-oai-gray-50 p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden dark:border-oai-gray-800 dark:bg-oai-gray-950"
                    role="tablist"
                    aria-label="时间范围"
                  >
                    {PERIODS.map((item) => {
                      const selected = period === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          title={item.hint}
                          onClick={() => setPeriod(item.id)}
                          className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                            selected
                              ? 'bg-white text-emerald-700 shadow-sm dark:bg-oai-gray-800 dark:text-emerald-300'
                              : 'text-oai-gray-500 hover:text-oai-black dark:text-oai-gray-400 dark:hover:text-white'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {view !== 'settings' && usage && (
                  <button
                    type="button"
                    onClick={() => exportUsageJson(usage, range)}
                    title="导出当前范围为 JSON"
                    aria-label="导出 JSON"
                    className="hidden rounded-xl border border-oai-gray-200 p-2 text-oai-gray-500 transition-colors hover:border-oai-gray-300 hover:text-oai-black dark:border-oai-gray-800 dark:text-oai-gray-400 dark:hover:border-oai-gray-700 dark:hover:text-white sm:inline-flex"
                  >
                    <Download size={15} />
                  </button>
                )}

                <button
                  type="button"
                  onClick={refresh}
                  disabled={!key || loading}
                  aria-label="刷新数据"
                  title="刷新数据"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-oai-gray-200 bg-white px-2.5 py-2 text-xs font-medium text-oai-gray-700 transition-colors hover:border-oai-gray-300 hover:text-oai-black disabled:opacity-50 dark:border-oai-gray-800 dark:bg-oai-gray-900 dark:text-oai-gray-300 dark:hover:border-oai-gray-700 dark:hover:text-white"
                >
                  <RefreshCw size={14} className={loading ? 'animate-spin text-emerald-600 dark:text-emerald-400' : undefined} />
                  <span className="hidden sm:inline">刷新</span>
                </button>
              </div>
            </div>

            {/* Custom date picker bar */}
            {view !== 'settings' && period === 'custom' && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-oai-gray-200/80 bg-oai-gray-50/70 px-3.5 py-2.5 text-xs dark:border-oai-gray-800 dark:bg-oai-gray-950/60">
                <div className="flex flex-wrap items-center gap-2.5 text-oai-gray-600 dark:text-oai-gray-300">
                  <Calendar size={14} className="text-emerald-600 dark:text-emerald-400" />
                  <label className="flex items-center gap-1.5">
                    <span>从</span>
                    <input
                      type="date"
                      value={customFrom}
                      max={customTo}
                      onChange={(e) => setCustomFrom(e.target.value)}
                      className="rounded-lg border border-oai-gray-200 bg-white px-2 py-1 font-mono text-xs text-oai-black dark:border-oai-gray-700 dark:bg-oai-gray-900 dark:text-white"
                    />
                  </label>
                  <label className="flex items-center gap-1.5">
                    <span>到</span>
                    <input
                      type="date"
                      value={customTo}
                      min={customFrom}
                      onChange={(e) => setCustomTo(e.target.value)}
                      className="rounded-lg border border-oai-gray-200 bg-white px-2 py-1 font-mono text-xs text-oai-black dark:border-oai-gray-700 dark:bg-oai-gray-900 dark:text-white"
                    />
                  </label>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { label: '昨日', range: { from: daysAgo(1), to: daysAgo(1) } },
                    { label: '近 14 天', range: { from: daysAgo(13), to: today() } },
                    { label: '本月', range: thisMonthRange() },
                    { label: '上月', range: lastMonthRange() },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => applyCustomPreset(preset.range)}
                      className="rounded-md border border-oai-gray-200 bg-white px-2 py-1 text-[11px] font-medium text-oai-gray-600 transition-colors hover:border-emerald-500 hover:text-emerald-700 dark:border-oai-gray-700 dark:bg-oai-gray-900 dark:text-oai-gray-300 dark:hover:text-emerald-300"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </header>

          {/* Main scrollable body */}
          <div className="flex-1 overflow-auto bg-oai-gray-50/50 px-4 py-5 dark:bg-oai-gray-950/30 sm:px-7 sm:py-6">
            <div className="mx-auto max-w-7xl space-y-5">
              {/* Error banner */}
              {error && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                >
                  <div className="flex items-center gap-2">
                    <AlertCircle size={15} className="shrink-0" />
                    <span>{error}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={refresh}
                      className="rounded-lg bg-red-600/10 px-2.5 py-1 font-semibold hover:bg-red-600/20"
                    >
                      重试
                    </button>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1 font-semibold text-white hover:bg-red-700"
                    >
                      <KeyRound size={12} />
                      更换密钥
                    </button>
                  </div>
                </div>
              )}

              {view === 'dashboard' && (
                <>
                  <KpiCards
                    insights={insights}
                    range={range}
                    loading={loading}
                    compactNumbers={prefs.compactNumbers}
                  />

                  <TrendChart rows={usage?.daily || []} />

                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                    <TokenBreakdown insights={insights} compactNumbers={prefs.compactNumbers} />
                    <SourceBreakdown
                      sources={sources}
                      compactNumbers={prefs.compactNumbers}
                      onSelectSource={handleInspectSource}
                    />
                  </div>

                  <ActivityHeatmap rows={usage?.daily || []} range={range} />

                  <TopModelsPreview
                    models={usage?.models || []}
                    totalTokens={insights.total}
                    compactNumbers={prefs.compactNumbers}
                    onViewAll={() => {
                      setSelectedSource('all');
                      setView('models');
                    }}
                  />

                  <DailyTable
                    rows={usage?.daily || []}
                    range={range}
                    compact
                    onViewAll={() => setView('daily')}
                  />
                </>
              )}

              {view === 'models' && (
                <ModelsView
                  models={usage?.models || []}
                  sources={sources}
                  compactNumbers={prefs.compactNumbers}
                  initialSourceFilter={selectedSource}
                  onClearSourceFilter={() => setSelectedSource('all')}
                />
              )}

              {view === 'daily' && (
                <DailyTable rows={usage?.daily || []} range={range} />
              )}

              {view === 'settings' && (
                <SettingsView
                  accessKey={key}
                  remembered={remembered}
                  onToggleRemember={handleToggleRemember}
                  onSignOut={handleSignOut}
                  prefs={prefs}
                  onUpdatePrefs={handleUpdatePrefs}
                  usage={usage}
                  range={range}
                  tz={tz}
                />
              )}
            </div>
          </div>

          <MobileBottomNav view={view} setView={setView} />
        </main>
      </div>
    </div>
  );
}
