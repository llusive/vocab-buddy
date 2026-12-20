import { afterEach, describe, expect, test, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import SignIn from './SignIn';
import { UserContext } from './context/userContext';

const renderSignIn = ({
  currentUser = null,
  isAuthLoading = false,
  handleUpdateUser = vi.fn().mockResolvedValue({}),
} = {}) => {
  const contextValue = {
    currentUser,
    isAuthLoading,
    handleUpdateUser,
  };

  render(
    <MemoryRouter initialEntries={['/signin']}>
      <UserContext.Provider value={contextValue}>
        <Routes>
          <Route path="/signin" element={<SignIn />} />
          <Route path="/dashboard" element={<p>Dashboard page</p>} />
        </Routes>
      </UserContext.Provider>
    </MemoryRouter>,
  );

  return { handleUpdateUser };
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('SignIn', () => {
  test('shows authentication loading', () => {
    renderSignIn({ isAuthLoading: true });
    expect(screen.getByRole('status').textContent).toContain('Loading...');
  });

  test('redirects authenticated users to the dashboard', () => {
    renderSignIn({
      currentUser: { _id: 'user-id' },
    });

    expect(screen.getByText('Dashboard page')).toBeTruthy();
  });

  test('submits trimmed and lowercased credentials', async () => {
    const handleUpdateUser = vi.fn().mockResolvedValue({});
    const user = userEvent.setup();
    renderSignIn({ handleUpdateUser });

    await user.type(screen.getByRole('textbox', { name: 'Email:' }), '  TEST@example.com  ');
    await user.type(screen.getByLabelText('Password:'), 'password');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => {
      expect(handleUpdateUser).toHaveBeenCalledWith({
        emailAddress: 'test@example.com',
        password: 'password',
      });
    });
  });

  test('disables submit while login is pending', async () => {
    let resolveLogin;
    const handleUpdateUser = vi.fn(
      () => new Promise((resolve) => {
        resolveLogin = resolve;
      }),
    );
    const user = userEvent.setup();
    renderSignIn({ handleUpdateUser });

    await user.type(screen.getByRole('textbox', { name: 'Email:' }), 'test@example.com');
    await user.type(screen.getByLabelText('Password:'), 'password');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    const pendingButton = screen.getByRole('button', {
      name: 'Signing in...',
    });
    expect(pendingButton.disabled).toBe(true);

    await user.click(pendingButton);
    expect(handleUpdateUser).toHaveBeenCalledOnce();

    resolveLogin({});
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Sign in' }).disabled,
      ).toBe(false);
    });
  });

  test('shows login errors', async () => {
    const handleUpdateUser = vi.fn().mockRejectedValue(
      new Error('Invalid credentials.'),
    );
    const user = userEvent.setup();
    renderSignIn({ handleUpdateUser });

    await user.type(screen.getByRole('textbox', { name: 'Email:' }), 'test@example.com');
    await user.type(screen.getByLabelText('Password:'), 'wrong');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(
      (await screen.findByRole('alert')).textContent,
    ).toContain('Invalid credentials.');
  });

  test('navigates to the dashboard after login', async () => {
    const handleUpdateUser = vi.fn().mockResolvedValue({});
    const user = userEvent.setup();
    renderSignIn({ handleUpdateUser });

    await user.type(screen.getByRole('textbox', { name: 'Email:' }), 'test@example.com');
    await user.type(screen.getByLabelText('Password:'), 'password');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(
      await screen.findByText('Dashboard page'),
    ).toBeTruthy();
  });
});
