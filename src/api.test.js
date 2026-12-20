import { afterEach, expect, test, vi } from 'vitest';
import { apiFetch } from './api';

afterEach(() => {
  vi.unstubAllGlobals();
});

test('dispatches auth:unauthorized for 401 responses', async () => {
  const listener = vi.fn();
  window.addEventListener('auth:unauthorized', listener);
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    status: 401,
  }));

  await apiFetch('/api/protected');

  expect(listener).toHaveBeenCalledOnce();
  expect(fetch).toHaveBeenCalledWith(
    '/api/protected',
    expect.objectContaining({ credentials: 'include' }),
  );

  window.removeEventListener('auth:unauthorized', listener);
});

test('does not dispatch auth:unauthorized for successful responses', async () => {
  const listener = vi.fn();
  window.addEventListener('auth:unauthorized', listener);
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    status: 200,
  }));

  await apiFetch('/api/protected');

  expect(listener).not.toHaveBeenCalled();
  window.removeEventListener('auth:unauthorized', listener);
});

test('does not dispatch auth:unauthorized for the initial session check', async () => {
  const listener = vi.fn();
  window.addEventListener('auth:unauthorized', listener);
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    status: 401,
  }));

  await apiFetch('/api/users/me');

  expect(listener).not.toHaveBeenCalled();
  window.removeEventListener('auth:unauthorized', listener);
});
