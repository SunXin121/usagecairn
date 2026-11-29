const SOURCE_META = {
  claude: { label: 'Claude Code', color: 'var(--community-claude)' },
  'claude-science': { label: 'Claude Science', color: '#e08963' },
  codex: { label: 'Codex CLI', color: 'var(--community-codex)' },
  antigravity: { label: 'Antigravity', color: '#10b981' },
  cursor: { label: 'Cursor', color: 'var(--community-cursor)' },
  opencode: { label: 'OpenCode', color: 'var(--community-opencode)' },
  gemini: { label: 'Gemini CLI', color: 'var(--community-gemini)' },
  kimi: { label: 'Kimi Code', color: 'var(--community-kimi)' },
  zcode: { label: 'ZCode', color: 'var(--community-zcode)' },
  mimo: { label: 'Mimo', color: 'var(--community-mimo)' },
  droid: { label: 'Droid', color: 'var(--community-droid)' },
  workbuddy: { label: 'WorkBuddy', color: 'var(--community-workbuddy)' },
  codebuddy: { label: 'CodeBuddy', color: '#0284c7' },
  copilot: { label: 'GitHub Copilot', color: 'var(--community-copilot)' },
  kiro: { label: 'Kiro', color: 'var(--community-kiro)' },
  grok: { label: 'Grok Build', color: 'var(--community-grok)' },
  deepseek: { label: 'DeepSeek', color: 'var(--community-deepseek)' },
  minimax: { label: 'MiniMax Code', color: 'var(--community-minimax)' },
  hermes: { label: 'Hermes Agent', color: 'var(--community-hermes)' },
  dumate: { label: 'DuMate', color: 'var(--community-dumate)' },
  trae: { label: 'TRAE', color: '#14b8a6' },
  'trae-cn': { label: 'TRAE CN', color: '#0d9488' },
  cline: { label: 'Cline', color: '#8b5cf6' },
  roocode: { label: 'Roo Code', color: '#ec4899' },
  zed: { label: 'Zed Agent', color: '#0ea5e9' },
  goose: { label: 'Goose', color: '#f97316' },
  devin: { label: 'Devin CLI', color: '#06b6d4' },
  anythingllm: { label: 'AnythingLLM', color: 'var(--provider-anythingllm)' },
  lmstudio: { label: 'LM Studio', color: 'var(--provider-lmstudio)' },
  unsloth: { label: 'Unsloth Studio', color: 'var(--provider-unsloth)' },
  qoder: { label: 'Qoder', color: '#22c55e' },
  kilo: { label: 'Kilo', color: '#eab308' },
  'command-code': { label: 'Command Code', color: '#64748b' },
  'pi-desktop': { label: 'PI-Desktop', color: '#d946ef' },
  openclaw: { label: 'OpenClaw', color: '#ef4444' },
  muse: { label: 'Muse Code', color: '#a855f7' },
  omo: { label: 'OmO', color: '#3b82f6' },
  reasonix: { label: 'Reasonix', color: '#6366f1' },
  pi: { label: 'pi', color: '#c026d3' },
  omp: { label: 'oh-my-pi', color: '#db2777' },
};

const FALLBACK_PALETTE = [
  '#059669', '#2563eb', '#d97706', '#7c3aed', '#0891b2',
  '#e11d48', '#4f46e5', '#0d9488', '#ea580c', '#65a30d',
];

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

export function getSourceMeta(source) {
  const normalized = String(source || 'unknown').toLowerCase();
  if (SOURCE_META[normalized]) return SOURCE_META[normalized];
  return {
    label: source || 'Unknown',
    color: FALLBACK_PALETTE[hashString(normalized) % FALLBACK_PALETTE.length],
  };
}

export function sourceColor(source) {
  return getSourceMeta(source).color;
}

export function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(Math.round(Number(value) || 0));
}

export function formatCompact(value) {
  const n = Number(value) || 0;
  if (Math.abs(n) < 1000) return formatNumber(n);
  return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 }).format(n);
}

export function formatTokens(value, compact = true) {
  return compact ? formatCompact(value) : formatNumber(value);
}

export function formatUsd(value) {
  const n = Number(value) || 0;
  if (n > 0 && n < 0.01) return '<$0.01';
  if (n >= 1000) return `$${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}`;
  return `$${n.toFixed(2)}`;
}

export function formatCostPerMillion(costUsd, tokens) {
  const t = Number(tokens) || 0;
  const c = Number(costUsd) || 0;
  if (t <= 0) return '—';
  const rate = (c / t) * 1_000_000;
  if (rate > 0 && rate < 0.01) return '<$0.01';
  return `$${rate.toFixed(2)}`;
}

export function formatPercent(ratio) {
  if (!Number.isFinite(ratio) || ratio <= 0) return '0%';
  if (ratio < 0.001) return '<0.1%';
  return `${(ratio * 100).toFixed(1)}%`;
}

export function maskAccessKey(key) {
  if (!key) return '未连接';
  if (key.length <= 4) return '••••';
  return `••••${key.slice(-4)}`;
}

export function formatShortDate(dayStr) {
  if (!dayStr || typeof dayStr !== 'string') return '';
  const parts = dayStr.split('-');
  if (parts.length !== 3) return dayStr;
  return `${parts[1]}/${parts[2]}`;
}

export function formatTimeStamp(date) {
  if (!date) return '';
  const pad = (v) => String(v).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function deriveSources(usage) {
  if (Array.isArray(usage?.sources) && usage.sources.length > 0) {
    return usage.sources;
  }
  const map = new Map();
  for (const row of usage?.models || []) {
    const key = row.source || 'unknown';
    const existing = map.get(key) || {
      source: key,
      input_tokens: 0,
      output_tokens: 0,
      cached_input_tokens: 0,
      cache_creation_input_tokens: 0,
      reasoning_output_tokens: 0,
      total_tokens: 0,
      conversation_count: 0,
      cost_usd: 0,
      model_count: 0,
    };
    existing.input_tokens += Number(row.input_tokens) || 0;
    existing.output_tokens += Number(row.output_tokens) || 0;
    existing.cached_input_tokens += Number(row.cached_input_tokens) || 0;
    existing.cache_creation_input_tokens += Number(row.cache_creation_input_tokens) || 0;
    existing.reasoning_output_tokens += Number(row.reasoning_output_tokens) || 0;
    existing.total_tokens += Number(row.total_tokens) || 0;
    existing.conversation_count += Number(row.conversation_count) || 0;
    existing.cost_usd += Number(row.cost_usd) || 0;
    existing.model_count += 1;
    map.set(key, existing);
  }
  return [...map.values()].sort((a, b) => b.total_tokens - a.total_tokens);
}

export function computeInsights(usage) {
  const summary = usage?.summary || {};
  const daily = usage?.daily || [];
  const models = usage?.models || [];
  const sources = deriveSources(usage);

  const input = Number(summary.input_tokens) || 0;
  const output = Number(summary.output_tokens) || 0;
  const cacheRead = Number(summary.cached_input_tokens) || 0;
  const cacheWrite = Number(summary.cache_creation_input_tokens) || 0;
  const reasoning = Number(summary.reasoning_output_tokens) || 0;
  const total = Number(summary.total_tokens) || 0;
  const cost = Number(summary.cost_usd) || 0;
  const sessions = Number(summary.conversation_count) || 0;

  const totalInputPool = input + cacheRead + cacheWrite;
  const cacheHitRate = totalInputPool > 0 ? cacheRead / totalInputPool : 0;
  const activeDays = daily.filter((row) => (Number(row.total_tokens) || 0) > 0).length;
  const avgDailyTokens = activeDays > 0 ? total / activeDays : 0;
  const avgDailyCost = activeDays > 0 ? cost / activeDays : 0;
  const peakDay = daily.reduce(
    (best, row) => ((Number(row.total_tokens) || 0) > (Number(best?.total_tokens) || 0) ? row : best),
    null
  );
  const ioRatio = output > 0 ? input / output : 0;

  return {
    input,
    output,
    cacheRead,
    cacheWrite,
    reasoning,
    total,
    cost,
    sessions,
    cacheHitRate,
    activeDays,
    avgDailyTokens,
    avgDailyCost,
    peakDay,
    ioRatio,
    sourceCount: sources.length,
    modelCount: models.length,
    topModel: models[0] || null,
    topSource: sources[0] || null,
  };
}

function triggerDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportDailyCsv(rows, range) {
  const headers = ['日期', '输入 Tokens', '输出 Tokens', '缓存读取', '缓存写入', '推理 Tokens', '合计 Tokens', '会话数', '估算费用(USD)'];
  const lines = [
    headers.join(','),
    ...(rows || []).map((row) => [
      row.day,
      Number(row.input_tokens) || 0,
      Number(row.output_tokens) || 0,
      Number(row.cached_input_tokens) || 0,
      Number(row.cache_creation_input_tokens) || 0,
      Number(row.reasoning_output_tokens) || 0,
      Number(row.total_tokens) || 0,
      Number(row.conversation_count) || 0,
      (Number(row.cost_usd) || 0).toFixed(4),
    ].join(',')),
  ];
  triggerDownload(
    `usagecairn-daily-${range.from}_to_${range.to}.csv`,
    `\uFEFF${lines.join('\n')}\n`,
    'text/csv;charset=utf-8'
  );
}

export function exportUsageJson(usage, range) {
  triggerDownload(
    `usagecairn-usage-${range.from}_to_${range.to}.json`,
    `${JSON.stringify(usage || {}, null, 2)}\n`,
    'application/json;charset=utf-8'
  );
}
