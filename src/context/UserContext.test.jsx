import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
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

test('ignores a stale session check that finishes after login', async () => {
  let resolveSessionCheck;
  const sessionCheck = new Promise((resolve) => {
    resolveSessionCheck = resolve;
  });
  vi.stubGlobal('fetch', vi.fn((url) => {
    if (url.endsWith('/api/users/me')) {
      return sessionCheck;
    }

    return Promise.resolve({
      status: 200,
      ok: true,
      json: () => Promise.resolve({
        data: {
          _id: 'user-id',
          emailAddress: 'test@example.com',
        },
      }),
    });
  }));

  const LoginControl = () => {
    const { currentUser, handleUpdateUser, isAuthLoading } =
      useUserContext();

    return (
      <>
        <span>{isAuthLoading ? 'loading' : 'loaded'}</span>
        <span>{currentUser ? currentUser._id : 'unauthenticated'}</span>
        <button
          type="button"
          onClick={() => handleUpdateUser({
            emailAddress: 'test@example.com',
            password: 'password',
          })}
        >
          Login
        </button>
      </>
    );
  };

  const user = userEvent.setup();
  render(
    <UserProvider>
      <LoginControl />
    </UserProvider>,
  );

  await user.click(screen.getByRole('button', { name: 'Login' }));
  await waitFor(() => {
    expect(screen.getByText('user-id')).toBeTruthy();
  });

  resolveSessionCheck({
    status: 401,
    ok: false,
  });

  await waitFor(() => {
    expect(screen.getByText('user-id')).toBeTruthy();
    expect(screen.getByText('loaded')).toBeTruthy();
  });
});
