import { afterEach, describe, expect, test, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import SignUp from './SignUp';
import { UserContext } from './context/userContext';

const renderSignUp = ({
  currentUser = null,
  isAuthLoading = false,
  handleUpdateUsers = vi.fn().mockResolvedValue({}),
} = {}) => {
  const contextValue = {
    currentUser,
    isAuthLoading,
    handleUpdateUsers,
  };

  render(
    <MemoryRouter initialEntries={['/signup']}>
      <UserContext.Provider value={contextValue}>
        <Routes>
          <Route path="/signup" element={<SignUp />} />
          <Route path="/signin" element={<p>Sign in page</p>} />
          <Route path="/dashboard" element={<p>Dashboard page</p>} />
        </Routes>
      </UserContext.Provider>
    </MemoryRouter>,
  );

  return { handleUpdateUsers };
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('SignUp', () => {
  test('shows authentication loading', () => {
    renderSignUp({ isAuthLoading: true });
    expect(screen.getByRole('status').textContent).toContain('Loading...');
  });

  test('redirects authenticated users to the dashboard', () => {
    renderSignUp({
      currentUser: { _id: 'user-id' },
    });

    expect(screen.getByText('Dashboard page')).toBeTruthy();
  });

  test('submits trimmed and lowercased account details', async () => {
    const handleUpdateUsers = vi.fn().mockResolvedValue({});
    const user = userEvent.setup();
    renderSignUp({ handleUpdateUsers });

    await user.type(screen.getByRole('textbox', { name: 'First name:' }), '  Test  ');
    await user.type(screen.getByRole('textbox', { name: 'Last name:' }), '  User  ');
    await user.type(screen.getByRole('textbox', { name: 'Email:' }), '  TEST@example.com  ');
    await user.type(screen.getByLabelText('Password:'), 'password');
    await user.click(screen.getByRole('button', { name: 'Sign up' }));

    await waitFor(() => {
      expect(handleUpdateUsers).toHaveBeenCalledWith({
        firstName: 'Test',
        lastName: 'User',
        emailAddress: 'test@example.com',
        password: 'password',
      });
    });
  });

  test('disables submit while signup is pending', async () => {
    let resolveSignup;
    const handleUpdateUsers = vi.fn(
      () => new Promise((resolve) => {
        resolveSignup = resolve;
      }),
    );
    const user = userEvent.setup();
    renderSignUp({ handleUpdateUsers });

    await user.type(screen.getByRole('textbox', { name: 'First name:' }), 'Test');
    await user.type(screen.getByRole('textbox', { name: 'Last name:' }), 'User');
    await user.type(screen.getByRole('textbox', { name: 'Email:' }), 'test@example.com');
    await user.type(screen.getByLabelText('Password:'), 'password');
    await user.click(screen.getByRole('button', { name: 'Sign up' }));

    const pendingButton = screen.getByRole('button', {
      name: 'Signing up...',
    });
    expect(pendingButton.disabled).toBe(true);

    await user.click(pendingButton);
    expect(handleUpdateUsers).toHaveBeenCalledOnce();

    resolveSignup({});
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Sign up' }).disabled,
      ).toBe(false);
    });
  });

  test('shows signup errors', async () => {
    const handleUpdateUsers = vi.fn().mockRejectedValue(
      new Error('Email already exists.'),
    );
    const user = userEvent.setup();
    renderSignUp({ handleUpdateUsers });

    await user.type(screen.getByRole('textbox', { name: 'First name:' }), 'Test');
    await user.type(screen.getByRole('textbox', { name: 'Last name:' }), 'User');
    await user.type(screen.getByRole('textbox', { name: 'Email:' }), 'test@example.com');
    await user.type(screen.getByLabelText('Password:'), 'password');
    await user.click(screen.getByRole('button', { name: 'Sign up' }));

    expect(
      (await screen.findByRole('alert')).textContent,
    ).toContain('Email already exists.');
  });

  test('resets fields and navigates to sign-in after signup', async () => {
    const handleUpdateUsers = vi.fn().mockResolvedValue({});
    const user = userEvent.setup();
    renderSignUp({ handleUpdateUsers });

    const firstName = screen.getByRole('textbox', { name: 'First name:' });
    const lastName = screen.getByRole('textbox', { name: 'Last name:' });
    const email = screen.getByRole('textbox', { name: 'Email:' });
    const password = screen.getByLabelText('Password:');

    await user.type(firstName, 'Test');
    await user.type(lastName, 'User');
    await user.type(email, 'test@example.com');
    await user.type(password, 'password');
    await user.click(screen.getByRole('button', { name: 'Sign up' }));

    expect(await screen.findByText('Sign in page')).toBeTruthy();
    expect(firstName.value).toBe('');
    expect(lastName.value).toBe('');
    expect(email.value).toBe('');
    expect(password.value).toBe('');
  });
});
