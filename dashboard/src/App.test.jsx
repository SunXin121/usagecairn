import React from 'react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { render, screen, waitFor, cleanup, fireEvent, act } from '@testing-library/react';
import App, { fetchUsage } from './App.jsx';
import { ThemeProvider } from './ui/foundation/ThemeProvider.jsx';

beforeEach(() => {
  window.matchMedia = vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  sessionStorage.clear();
  try { localStorage.clear(); } catch (_) {}
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

test('usage fetch attaches account key and renders server totals in the dashboard', async () => {
  const key = 'custom-secret-key-9876';
  sessionStorage.setItem('tt.accessKey', key);
  const payload = {
    summary: { total_tokens: 160, input_tokens: 140, output_tokens: 20, cached_input_tokens: 0, cost_usd: 0.1, conversation_count: 2 },
    daily: [{ day: '2026-10-18', input_tokens: 140, output_tokens: 20, total_tokens: 160, conversation_count: 2, cost_usd: 0.1 }],
    models: [{ source: 'claude', model: 'claude-sonnet-4', input_tokens: 140, output_tokens: 20, total_tokens: 160, cost_usd: 0.1 }],
  };
  const request = vi.fn().mockResolvedValue({ ok: true, json: async () => payload });
  expect((await fetchUsage(key, '2026-10-18', '2026-10-18', request)).summary.total_tokens).toBe(160);
  expect(request.mock.calls[0][0]).toContain('/api/usage?');
  expect(request.mock.calls[0][1].headers.Authorization).toBe(`Bearer ${key}`);
  vi.stubGlobal('fetch', request);
  render(<ThemeProvider><App /></ThemeProvider>);
  await waitFor(() => expect(screen.getAllByText('160').length).toBeGreaterThan(0));
  expect(screen.getByText('claude-sonnet-4')).toBeTruthy();
  expect(screen.getAllByText('$0.10').length).toBeGreaterThan(0);
  expect(screen.queryByText('排行榜')).toBeNull();
});

test('auth screen does not show tt_ prefix, accepts arbitrary keys, and masks key without tt_', async () => {
  const customKey = 'my-private-token-4321';
  const payload = {
    summary: { total_tokens: 500, input_tokens: 400, output_tokens: 100, cost_usd: 0.25 },
    daily: [{ day: '2026-10-18', total_tokens: 500, cost_usd: 0.25 }],
    models: [{ source: 'antigravity', model: 'gemini-4-neon', total_tokens: 500, cost_usd: 0.25 }],
  };
  const request = vi.fn().mockResolvedValue({ ok: true, json: async () => payload });
  vi.stubGlobal('fetch', request);

  render(<ThemeProvider><App /></ThemeProvider>);
  const input = screen.getByLabelText('访问密钥');
  expect(input.getAttribute('placeholder')).not.toContain('tt_');
  expect(document.body.textContent).not.toContain('tt_');
  expect(input.getAttribute('type')).toBe('password');

  fireEvent.click(screen.getByLabelText('显示密钥'));
  expect(input.getAttribute('type')).toBe('text');

  fireEvent.change(input, { target: { value: customKey } });
  fireEvent.click(screen.getByText('连接'));

  await waitFor(() => expect(screen.getAllByText('500').length).toBeGreaterThan(0));
  expect(request.mock.calls[0][1].headers.Authorization).toBe(`Bearer ${customKey}`);
  expect(screen.getByText('••••4321')).toBeTruthy();
  expect(document.body.textContent).not.toContain('tt_');

  // Check settings view masked key as well
  fireEvent.click(screen.getAllByText('设置')[0]);
  await waitFor(() => expect(screen.getByText('访问密钥（脱敏）')).toBeTruthy());
  expect(screen.getAllByText('••••4321').length).toBeGreaterThan(0);
  expect(document.body.textContent).not.toContain('tt_');
});

test('large usage ranges show an actionable error', async () => {
  await expect(fetchUsage('key', '2020-01-01', '2026-01-01', async () => ({ ok: false, status: 400 })))
    .rejects.toThrow('请缩短日期范围');
});

test('a late response from a signed-out account cannot replace the new account', async () => {
  const first = 'account-first-key-1111';
  const second = 'account-second-key-2222';
  window.sessionStorage.setItem('tt.accessKey', first);
  let resolveOld;
  const old = new Promise((resolve) => { resolveOld = resolve; });
  const payload = (total) => ({ summary: { total_tokens: total }, daily: [], models: [] });
  vi.stubGlobal('fetch', vi.fn((_, options) => options.headers.Authorization === `Bearer ${first}`
    ? old : Promise.resolve({ ok: true, json: async () => payload(222) })));
  render(<ThemeProvider><App /></ThemeProvider>);
  await waitFor(() => expect(fetch).toHaveBeenCalled());
  fireEvent.click(screen.getByText('退出账号'));
  fireEvent.change(screen.getByLabelText('访问密钥'), { target: { value: second } });
  fireEvent.click(screen.getByText('连接'));
  await waitFor(() => expect(screen.getAllByText('222').length).toBeGreaterThan(0));
  await act(async () => resolveOld({ ok: true, json: async () => payload(111) }));
  expect(screen.queryByText('111')).toBeNull();
  expect(screen.getAllByText('222').length).toBeGreaterThan(0);
});

test('every period tab stays inside the server date-range limit', async () => {
  const key = 'period-test-key';
  sessionStorage.setItem('tt.accessKey', key);
  const request = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ summary: {}, daily: [], models: [] }) });
  vi.stubGlobal('fetch', request);
  render(<ThemeProvider><App /></ThemeProvider>);
  await waitFor(() => expect(request).toHaveBeenCalled());
  let expected = request.mock.calls.length;
  for (const label of ['日', '周', '月', '季', '总计']) {
    fireEvent.click(screen.getByText(label));
    await waitFor(() => expect(request.mock.calls.length).toBeGreaterThan(expected));
    expected = request.mock.calls.length;
  }
  const spans = request.mock.calls.map(([url]) => {
    const params = new URL(url, 'http://localhost').searchParams;
    return (Date.parse(`${params.get('to')}T00:00:00Z`) - Date.parse(`${params.get('from')}T00:00:00Z`)) / 86400000;
  });
  expect(spans.length).toBeGreaterThan(0);
  expect(Math.max(...spans)).toBeLessThanOrEqual(3660);
  expect(Math.min(...spans)).toBeGreaterThanOrEqual(0);
});

test('usage requests carry the viewer time zone and local calendar days', async () => {
  const request = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ summary: {}, daily: [], models: [] }) });
  await fetchUsage('key', '2026-10-19', '2026-10-19', request, 'Asia/Shanghai');
  expect(new URL(request.mock.calls[0][0], 'http://localhost').searchParams.get('tz')).toBe('Asia/Shanghai');

  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 9, 19, 7, 0, 0));
  try {
    sessionStorage.setItem('tt.accessKey', 'tz-test-key');
    vi.stubGlobal('fetch', request);
    render(<ThemeProvider><App /></ThemeProvider>);
    fireEvent.click(screen.getByText('日'));
    await waitFor(() => {
      const params = new URL(request.mock.calls.at(-1)[0], 'http://localhost').searchParams;
      expect(params.get('from')).toBe('2026-10-19');
      expect(params.get('to')).toBe('2026-10-19');
      expect(params.get('tz')).toBeTruthy();
    });
  } finally { vi.useRealTimers(); }
});

test('models view filters by search and source and daily view filters by date', async () => {
  sessionStorage.setItem('tt.accessKey', 'views-test-key');
  const payload = {
    summary: { total_tokens: 1500, input_tokens: 1000, output_tokens: 300, cached_input_tokens: 200, cost_usd: 1.5, conversation_count: 5 },
    daily: [
      { day: '2026-10-18', input_tokens: 600, output_tokens: 200, cached_input_tokens: 200, total_tokens: 1000, conversation_count: 3, cost_usd: 1.0 },
      { day: '2026-10-19', input_tokens: 400, output_tokens: 100, cached_input_tokens: 0, total_tokens: 500, conversation_count: 2, cost_usd: 0.5 },
    ],
    models: [
      { source: 'claude', model: 'claude-sonnet-4', input_tokens: 600, output_tokens: 200, cached_input_tokens: 200, total_tokens: 1000, cost_usd: 1.0, conversation_count: 3 },
      { source: 'codex', model: 'gpt-6-luna', input_tokens: 400, output_tokens: 100, cached_input_tokens: 0, total_tokens: 500, cost_usd: 0.5, conversation_count: 2 },
    ],
  };
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => payload }));
  render(<ThemeProvider><App /></ThemeProvider>);
  await waitFor(() => expect(screen.getByText('claude-sonnet-4')).toBeTruthy());

  // Switch to Models view and search
  fireEvent.click(screen.getByText('模型与来源'));
  await waitFor(() => expect(screen.getByLabelText('搜索模型或来源')).toBeTruthy());
  expect(screen.getByText('gpt-6-luna')).toBeTruthy();
  fireEvent.change(screen.getByLabelText('搜索模型或来源'), { target: { value: 'luna' } });
  expect(screen.queryByText('claude-sonnet-4')).toBeNull();
  expect(screen.getByText('gpt-6-luna')).toBeTruthy();

  // Switch to Daily view and filter date
  fireEvent.click(screen.getAllByText('每日明细')[0]);
  await waitFor(() => expect(screen.getByLabelText('筛选日期')).toBeTruthy());
  fireEvent.change(screen.getByLabelText('筛选日期'), { target: { value: '2026-10-19' } });
  expect(screen.queryByText('2026-10-18')).toBeNull();
  expect(screen.getByText('2026-10-19')).toBeTruthy();
});
