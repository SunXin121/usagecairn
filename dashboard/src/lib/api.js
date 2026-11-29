export const SESSION_KEY_STORAGE = 'tt.accessKey';
export const LOCAL_KEY_STORAGE = 'usagecairn.accessKey';
export const PREFS_STORAGE = 'usagecairn.prefs';

export const PERIODS = [
  { id: 'day', label: '日', hint: '今日' },
  { id: 'week', label: '周', hint: '近 7 天' },
  { id: 'month', label: '月', hint: '近 30 天' },
  { id: 'quarter', label: '季', hint: '近 90 天' },
  { id: 'total', label: '总计', hint: '全部记录' },
  { id: 'custom', label: '自定义', hint: '自定义范围' },
];

// The API rejects ranges wider than 10 years, so "总计" asks for the widest
// window it accepts instead of a literal epoch start that would 400.
export const TOTAL_WINDOW_DAYS = 3650;

export function browserTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

const pad = (value) => String(value).padStart(2, '0');
export const localDay = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export const today = () => localDay(new Date());

// Calendar arithmetic (not 24h multiples) so DST transitions never skip a day.
export function daysAgo(n) {
  const date = new Date();
  date.setDate(date.getDate() - n);
  return localDay(date);
}

export function thisMonthRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  return { from: localDay(start), to: localDay(now) };
}

export function lastMonthRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const end = new Date(now.getFullYear(), now.getMonth(), 0);
  return { from: localDay(start), to: localDay(end) };
}

export function rangeFor(period, customFrom, customTo) {
  if (period === 'custom') return { from: customFrom || daysAgo(29), to: customTo || today() };
  if (period === 'day') return { from: today(), to: today() };
  if (period === 'week') return { from: daysAgo(6), to: today() };
  if (period === 'quarter') return { from: daysAgo(89), to: today() };
  if (period === 'total') return { from: daysAgo(TOTAL_WINDOW_DAYS), to: today() };
  return { from: daysAgo(29), to: today() };
}

export function dateSpanDays(from, to) {
  const start = Date.parse(`${from}T00:00:00Z`);
  const end = Date.parse(`${to}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return 1;
  return Math.round((end - start) / 86400000) + 1;
}

export async function fetchUsage(key, from, to, request = fetch, tz = browserTimeZone()) {
  const query = new URLSearchParams({ from, to, tz });
  const response = await request(`/api/usage?${query}`, {
    headers: { Authorization: `Bearer ${key}` },
    cache: 'no-store',
  });
  if (!response.ok) {
    throw new Error(
      response.status === 401
        ? '访问密钥无效，请检查密钥是否与服务端 ACCESS_KEY 一致'
        : response.status === 400
          ? '日期范围无效或数据过多，请缩短日期范围'
          : response.status === 503
            ? '服务端尚未配置 ACCESS_KEY 环境变量'
            : `读取失败 (HTTP ${response.status})`
    );
  }
  return response.json();
}

export function readStoredKey() {
  try {
    const session = window.sessionStorage?.getItem(SESSION_KEY_STORAGE);
    if (session) return { key: session, remembered: Boolean(window.localStorage?.getItem(LOCAL_KEY_STORAGE)) };
    const local = window.localStorage?.getItem(LOCAL_KEY_STORAGE);
    if (local) {
      window.sessionStorage?.setItem(SESSION_KEY_STORAGE, local);
      return { key: local, remembered: true };
    }
  } catch (_) {
    // Ignore storage access errors in restricted environments.
  }
  return { key: '', remembered: false };
}

export function persistKey(key, remember) {
  try {
    window.sessionStorage?.setItem(SESSION_KEY_STORAGE, key);
    if (remember) {
      window.localStorage?.setItem(LOCAL_KEY_STORAGE, key);
    } else {
      window.localStorage?.removeItem(LOCAL_KEY_STORAGE);
    }
  } catch (_) {
    // Ignore storage access errors.
  }
}

export function clearStoredKey() {
  try {
    window.sessionStorage?.removeItem(SESSION_KEY_STORAGE);
    window.localStorage?.removeItem(LOCAL_KEY_STORAGE);
  } catch (_) {
    // Ignore storage access errors.
  }
}

export function readPrefs() {
  try {
    const raw = window.localStorage?.getItem(PREFS_STORAGE);
    if (!raw) return { compactNumbers: true, autoRefreshMs: 0 };
    const parsed = JSON.parse(raw);
    return {
      compactNumbers: parsed.compactNumbers !== false,
      autoRefreshMs: [0, 60000, 300000].includes(Number(parsed.autoRefreshMs)) ? Number(parsed.autoRefreshMs) : 0,
    };
  } catch {
    return { compactNumbers: true, autoRefreshMs: 0 };
  }
}

export function writePrefs(prefs) {
  try {
    window.localStorage?.setItem(PREFS_STORAGE, JSON.stringify(prefs));
  } catch (_) {
    // Ignore storage errors.
  }
}
