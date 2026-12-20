import { afterEach, describe, expect, test, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SavedWordsTab from './SavedWordsTab';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('SavedWordsTab', () => {
  test('shows loading and empty states', () => {
    const { rerender } = render(
      <SavedWordsTab
        savedWords={[]}
        isLoadingSavedWords={true}
        savedWordsError=""
        onSavedWordDeleted={vi.fn()}
      />,
    );

    expect(screen.getByRole('status').textContent).toContain(
      'Loading words...',
    );

    rerender(
      <SavedWordsTab
        savedWords={[]}
        isLoadingSavedWords={false}
        savedWordsError=""
        onSavedWordDeleted={vi.fn()}
      />,
    );

    expect(screen.getByText('No saved words yet.')).toBeTruthy();
  });

  test('shows load errors', () => {
    render(
      <SavedWordsTab
        savedWords={[]}
        isLoadingSavedWords={false}
        savedWordsError="Unable to load saved words."
        onSavedWordDeleted={vi.fn()}
      />,
    );

    expect(screen.getByRole('alert').textContent).toContain(
      'Unable to load saved words.',
    );
  });

  test('shows remove errors', async () => {
    vi.stubGlobal('fetch', vi.fn(() =>
      Promise.resolve({
        ok: false,
        json: () => Promise.resolve({ error: 'Unable to remove.' }),
      }),
    ));
    const user = userEvent.setup();

    render(
      <SavedWordsTab
        savedWords={[{
          _id: 'saved-word-id',
          word: 'hello',
          definitions: [{
            definition: 'A greeting.',
            partOfSpeech: 'noun',
          }],
        }]}
        isLoadingSavedWords={false}
        savedWordsError=""
        onSavedWordDeleted={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Remove' }));

    expect(
      (await screen.findByRole('alert')).textContent,
    ).toContain('Unable to remove.');
  });

  test('disables remove while a saved word is being removed', async () => {
    let resolveDelete;
    const fetchMock = vi.fn(
      () => new Promise((resolve) => {
        resolveDelete = resolve;
      }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const onSavedWordDeleted = vi.fn();
    const user = userEvent.setup();

    render(
      <SavedWordsTab
        savedWords={[{
          _id: 'saved-word-id',
          word: 'hello',
          definitions: [{
            definition: 'A greeting.',
            partOfSpeech: 'noun',
          }],
        }]}
        isLoadingSavedWords={false}
        savedWordsError=""
        onSavedWordDeleted={onSavedWordDeleted}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Remove' }));

    const removingButton = screen.getByRole('button', {
      name: 'Removing...',
    });
    expect(removingButton.disabled).toBe(true);

    await user.click(removingButton);
    expect(fetchMock).toHaveBeenCalledOnce();

    resolveDelete({
      ok: true,
      json: () => Promise.resolve({ data: {} }),
    });

    await waitFor(() => {
      expect(onSavedWordDeleted).toHaveBeenCalledWith('saved-word-id');
    });
  });
});
