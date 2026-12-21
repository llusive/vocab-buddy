import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FlashcardsTab from './FlashcardsTab';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('FlashcardsTab', () => {
  test('shows loading and empty states', () => {
    const { rerender } = render(
      <FlashcardsTab
        flashcards={[]}
        isLoadingFlashcards={true}
        flashcardsError=""
        onFlashcardDeleted={vi.fn()}
      />,
    );

    expect(screen.getByRole('status').textContent).toContain(
      'Loading flashcards...',
    );

    rerender(
      <FlashcardsTab
        flashcards={[]}
        isLoadingFlashcards={false}
        flashcardsError=""
        onFlashcardDeleted={vi.fn()}
      />,
    );

    expect(screen.getByText('No flashcards yet.')).toBeTruthy();
  });

  test('shows load errors', () => {
    render(
      <FlashcardsTab
        flashcards={[]}
        isLoadingFlashcards={false}
        flashcardsError="Unable to load flashcards."
        onFlashcardDeleted={vi.fn()}
      />,
    );

    expect(screen.getByRole('alert').textContent).toContain(
      'Unable to load flashcards.',
    );
  });

  test('filters flashcards immediately and shows a filtered empty state', async () => {
    const user = userEvent.setup();

    render(
      <FlashcardsTab
        flashcards={[
          {
            _id: 'hello-id',
            word: 'hello',
            definitions: [],
          },
          {
            _id: 'world-id',
            word: 'world',
            definitions: [],
          },
        ]}
        isLoadingFlashcards={false}
        flashcardsError=""
        onFlashcardDeleted={vi.fn()}
      />,
    );

    const search = screen.getByRole('searchbox', {
      name: 'Search flashcards',
    });

    await user.type(search, 'HEL');

    expect(screen.getByText('hello')).toBeTruthy();
    expect(screen.queryByText('world')).toBeNull();

    await user.clear(search);
    expect(screen.getByText('world')).toBeTruthy();

    await user.type(search, 'missing');
    expect(
      screen.getByText('No flashcards match your search.'),
    ).toBeTruthy();
    expect(screen.queryByText('hello')).toBeNull();
    expect(screen.queryByText('world')).toBeNull();
  });

  test('renders flashcards in viewport-sized batches', () => {
    const observe = vi.fn();
    const disconnect = vi.fn();
    let loadMore;

    vi.stubGlobal('IntersectionObserver', class {
      constructor(callback) {
        loadMore = callback;
      }

      observe = observe;
      disconnect = disconnect;
    });

    const flashcards = Array.from({ length: 25 }, (_, index) => ({
      _id: `flashcard-${index}`,
      word: `word-${index}`,
      definitions: [],
    }));

    render(
      <FlashcardsTab
        flashcards={flashcards}
        isLoadingFlashcards={false}
        flashcardsError=""
        onFlashcardDeleted={vi.fn()}
      />,
    );

    const initialCount = screen.getAllByText(/^word-/).length;
    expect(initialCount).toBeGreaterThanOrEqual(2);
    expect(initialCount).toBeLessThanOrEqual(4);
    expect(screen.queryByText(`word-${initialCount}`)).toBeNull();

    act(() => {
      loadMore([{ isIntersecting: true }]);
    });

    expect(screen.getAllByText(/^word-/)).toHaveLength(initialCount * 2);
    expect(screen.getByText('word-0')).toBeTruthy();

    while (screen.getAllByText(/^word-/).length < 25) {
      act(() => {
        loadMore([{ isIntersecting: true }]);
      });
    }

    expect(screen.getAllByText(/^word-/)).toHaveLength(25);
    expect(disconnect).toHaveBeenCalled();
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
      <FlashcardsTab
        flashcards={[{
          _id: 'flashcard-id',
          word: 'hello',
          definitions: [{
            definition: 'A greeting.',
            partOfSpeech: 'noun',
          }],
        }]}
        isLoadingFlashcards={false}
        flashcardsError=""
        onFlashcardDeleted={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Remove' }));

    expect(
      (await screen.findByRole('alert')).textContent,
    ).toContain('Unable to remove.');
  });

  test('disables remove while a flashcard is being removed', async () => {
    let resolveDelete;
    const fetchMock = vi.fn(
      () => new Promise((resolve) => {
        resolveDelete = resolve;
      }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const onFlashcardDeleted = vi.fn();
    const user = userEvent.setup();

    render(
      <FlashcardsTab
        flashcards={[{
          _id: 'flashcard-id',
          word: 'hello',
          definitions: [{
            definition: 'A greeting.',
            partOfSpeech: 'noun',
          }],
        }]}
        isLoadingFlashcards={false}
        flashcardsError=""
        onFlashcardDeleted={onFlashcardDeleted}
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
      expect(onFlashcardDeleted).toHaveBeenCalledWith('flashcard-id');
    });
  });
});
