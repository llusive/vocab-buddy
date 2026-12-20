import { afterEach, describe, expect, test, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import SettingsTab from './SettingsTab';

const currentUser = {
  _id: 'user-id',
  firstName: 'Test',
  lastName: 'User',
  emailAddress: 'test@example.com',
};

const renderSettings = (overrides = {}) => {
  const props = {
    currentUser,
    handleUpdateEmailAddress: vi.fn().mockResolvedValue(currentUser),
    handleUpdatePassword: vi.fn().mockResolvedValue(currentUser),
    handleSignOut: vi.fn().mockResolvedValue(undefined),
    handleDeleteAccount: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  };

  render(
    <MemoryRouter>
      <SettingsTab {...props} />
    </MemoryRouter>,
  );

  return props;
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('SettingsTab', () => {
  test('updates password and closes the password form', async () => {
    const handleUpdatePassword = vi.fn().mockResolvedValue(currentUser);
    const user = userEvent.setup();

    renderSettings({ handleUpdatePassword });

    await user.click(
      screen.getByRole('button', { name: 'Change password' }),
    );
    await user.type(
      screen.getByLabelText('Current password'),
      'old-password',
    );
    await user.type(
      screen.getByLabelText('New password'),
      'new-password',
    );
    await user.type(
      screen.getByLabelText('Confirm new password'),
      'new-password',
    );
    await user.click(
      screen.getByRole('button', { name: 'Update password' }),
    );

    await waitFor(() => {
      expect(handleUpdatePassword).toHaveBeenCalledWith(
        'user-id',
        {
          currentPassword: 'old-password',
          newPassword: 'new-password',
        },
      );
    });
    expect(
      screen.queryByLabelText('Current password'),
    ).toBeNull();
  });

  test('shows password mismatch errors', async () => {
    const user = userEvent.setup();
    renderSettings();

    await user.click(
      screen.getByRole('button', { name: 'Change password' }),
    );
    await user.type(
      screen.getByLabelText('Current password'),
      'old-password',
    );
    await user.type(
      screen.getByLabelText('New password'),
      'new-password',
    );
    await user.type(
      screen.getByLabelText('Confirm new password'),
      'different-password',
    );
    await user.click(
      screen.getByRole('button', { name: 'Update password' }),
    );

    expect(
      (await screen.findByRole('alert')).textContent,
    ).toContain('New passwords do not match.');
  });

  test('clears password errors when cancelling', async () => {
    const user = userEvent.setup();
    renderSettings();

    await user.click(
      screen.getByRole('button', { name: 'Change password' }),
    );
    await user.type(
      screen.getByLabelText('Current password'),
      'old-password',
    );
    await user.type(
      screen.getByLabelText('New password'),
      'new-password',
    );
    await user.type(
      screen.getByLabelText('Confirm new password'),
      'different-password',
    );
    await user.click(
      screen.getByRole('button', { name: 'Update password' }),
    );

    expect(
      (await screen.findByRole('alert')).textContent,
    ).toContain('New passwords do not match.');

    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.queryByRole('alert')).toBeNull();
  });

  test('disables password update while pending', async () => {
    let resolveUpdate;
    const handleUpdatePassword = vi.fn(
      () => new Promise((resolve) => {
        resolveUpdate = resolve;
      }),
    );
    const user = userEvent.setup();
    renderSettings({ handleUpdatePassword });

    await user.click(
      screen.getByRole('button', { name: 'Change password' }),
    );
    await user.type(
      screen.getByLabelText('Current password'),
      'old-password',
    );
    await user.type(
      screen.getByLabelText('New password'),
      'new-password',
    );
    await user.type(
      screen.getByLabelText('Confirm new password'),
      'new-password',
    );
    await user.click(
      screen.getByRole('button', { name: 'Update password' }),
    );

    const pendingButton = screen.getByRole('button', {
      name: 'Updating...',
    });
    expect(pendingButton.disabled).toBe(true);

    await user.click(pendingButton);
    expect(handleUpdatePassword).toHaveBeenCalledOnce();

    resolveUpdate(currentUser);
    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: 'Updating...' }),
      ).toBeNull();
    });
  });

  test('updates email and closes the edit form', async () => {
    const handleUpdateEmailAddress = vi.fn().mockResolvedValue(currentUser);
    const user = userEvent.setup();

    renderSettings({ handleUpdateEmailAddress });

    await user.click(
      screen.getByRole('button', { name: 'Edit email address' }),
    );
    const emailInput = screen.getByRole('textbox', {
      name: 'Email address',
    });
    await user.clear(emailInput);
    await user.type(emailInput, 'updated@example.com');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(handleUpdateEmailAddress).toHaveBeenCalledWith(
        'user-id',
        'updated@example.com',
      );
    });
    expect(
      screen.queryByRole('textbox', { name: 'Email address' }),
    ).toBeNull();
  });

  test('shows email update errors', async () => {
    const handleUpdateEmailAddress = vi.fn().mockRejectedValue(
      new Error('Email update failed.'),
    );
    const user = userEvent.setup();

    renderSettings({ handleUpdateEmailAddress });

    await user.click(
      screen.getByRole('button', { name: 'Edit email address' }),
    );
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(
      (await screen.findByRole('alert')).textContent,
    ).toContain('Email update failed.');
  });

  test('cancels email editing', async () => {
    const user = userEvent.setup();
    renderSettings();

    await user.click(
      screen.getByRole('button', { name: 'Edit email address' }),
    );
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(
      screen.queryByRole('textbox', { name: 'Email address' }),
    ).toBeNull();
  });

  test('disables email save while an update is pending', async () => {
    let resolveUpdate;
    const handleUpdateEmailAddress = vi.fn(
      () => new Promise((resolve) => {
        resolveUpdate = resolve;
      }),
    );
    const user = userEvent.setup();

    renderSettings({ handleUpdateEmailAddress });

    await user.click(
      screen.getByRole('button', { name: 'Edit email address' }),
    );
    const emailInput = screen.getByRole('textbox', {
      name: 'Email address',
    });
    await user.clear(emailInput);
    await user.type(emailInput, 'updated@example.com');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    const savingButton = screen.getByRole('button', {
      name: 'Saving...',
    });
    expect(savingButton.disabled).toBe(true);

    await user.click(savingButton);
    expect(handleUpdateEmailAddress).toHaveBeenCalledOnce();

    resolveUpdate(currentUser);
    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: 'Saving...' }),
      ).toBeNull();
    });
  });

  test('disables sign out while the request is pending', async () => {
    let resolveSignOut;
    const handleSignOut = vi.fn(
      () => new Promise((resolve) => {
        resolveSignOut = resolve;
      }),
    );
    const user = userEvent.setup();

    renderSettings({ handleSignOut });

    await user.click(screen.getByRole('button', { name: 'Sign out' }));

    const signingOutButton = screen.getByRole('button', {
      name: 'Signing out...',
    });
    expect(signingOutButton.disabled).toBe(true);

    await user.click(signingOutButton);
    expect(handleSignOut).toHaveBeenCalledOnce();

    resolveSignOut();
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Sign out' }).disabled,
      ).toBe(false);
    });
  });

  test('disables account deletion while the request is pending', async () => {
    let resolveDelete;
    const handleDeleteAccount = vi.fn(
      () => new Promise((resolve) => {
        resolveDelete = resolve;
      }),
    );
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const user = userEvent.setup();

    renderSettings({ handleDeleteAccount });

    await user.click(
      screen.getByRole('button', { name: 'Delete account' }),
    );

    const deletingButton = screen.getByRole('button', {
      name: 'Deleting...',
    });
    expect(deletingButton.disabled).toBe(true);

    await user.click(deletingButton);
    expect(handleDeleteAccount).toHaveBeenCalledOnce();

    resolveDelete();
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Delete account' }).disabled,
      ).toBe(false);
    });
  });
});
