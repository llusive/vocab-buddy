import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { UserProvider } from './UserContext.jsx';
import { useUserContext } from './userContext.js';

const AuthState = () => {
  const { authError, currentUser, isAuthLoading } = useUserContext();

  return (
    <>
      <span>{isAuthLoading ? 'loading' : 'loaded'}</span>
      <span>{currentUser ? 'authenticated' : 'unauthenticated'}</span>
      {authError && <span role="alert">{authError}</span>}
    </>
  );
};

afterEach(() => {
  vi.unstubAllGlobals();
});

test('distinguishes normal unauthenticated state from auth errors', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    status: 401,
    ok: false,
  }));

  render(
    <UserProvider>
      <AuthState />
    </UserProvider>,
  );

  await waitFor(() => {
    expect(screen.getByText('loaded')).toBeTruthy();
  });
  expect(screen.getByText('unauthenticated')).toBeTruthy();
  expect(screen.queryByRole('alert')).toBeNull();
});

test('shows an authentication-check error for server failures', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    status: 503,
    ok: false,
  }));

  render(
    <UserProvider>
      <AuthState />
    </UserProvider>,
  );

  expect(
    (await screen.findByRole('alert')).textContent,
  ).toContain('Unable to verify your session.');
});
