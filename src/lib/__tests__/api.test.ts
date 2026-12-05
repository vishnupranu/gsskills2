import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import type { ApiError } from '../api';

process.env.VITE_API_BASE_URL = 'http://localhost:4001';
const { signIn } = await import('../api');

const fetchMock = vi.fn();
beforeEach(() => {
  (globalThis as { fetch?: typeof fetch }).fetch = fetchMock;
  fetchMock.mockClear();
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('api.signIn', () => {
  it('posts credentials to the backend and maps the session', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        userId: 'u1',
        email: 'learner@gs.test',
        token: 'sess_123',
        expiresAt: '2026-12-05T21:00:00Z',
      }),
    });
    const res = await signIn({ email: 'learner@gs.test', password: 'secret1234' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://localhost:4001/auth.signin');
    expect(init?.method).toBe('POST');
    expect(init?.headers).toMatchObject({ 'Content-Type': 'application/json' });
    expect(init?.body).toBe(JSON.stringify({ email: 'learner@gs.test', password: 'secret1234' }));
    expect(res).toMatchObject({ userId: 'u1', token: 'sess_123' });
  });

  it('throws ApiError with status and code on 401', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({ message: 'invalid email or password', code: 'unauthenticated' }),
    });
    await expect(signIn({ email: 'x', password: 'bad' })).rejects.toMatchObject({
      status: 401,
      code: 'unauthenticated',
      message: 'invalid email or password',
    } as ApiError);
  });
});
