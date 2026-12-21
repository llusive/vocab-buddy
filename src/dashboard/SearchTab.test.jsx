import { afterEach, describe, expect, test, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchTab from './SearchTab';

const dictionaryEntry = {
  word: 'hello',
  phonetic: '/həˈləʊ/',
  meanings: [{
    partOfSpeech: 'noun',
    definitions: [{
      definition: 'A greeting.',
      example: 'Hello!',
    }],
  }],
};

const createFetchMock = (flashcards = []) => {
  return vi.fn((url) => {
    if (String(url).includes('dictionaryapi.dev')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([dictionaryEntry]),
      });
    }

    if (url === '/api/flashcards/create') {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({
          data: {
            _id: 'flashcard-id',
            word: 'hello',
            definitions: flashcards,
          },
        }),
      });
    }

    throw new Error(`Unexpected fetch URL: ${url}`);
  });
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('SearchTab', () => {
  test('shows an empty search error', async () => {
    const user = userEvent.setup();
    render(
      <SearchTab
        currentUser={{ _id: 'user-id' }}
        flashcards={[]}
        isLoadingFlashcards={false}
        flashcardsError=""
        onFlashcardAdded={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(screen.queryByRole('alert')).toBeNull();
  });

  test('shows a dictionary API error', async () => {
    vi.stubGlobal('fetch', vi.fn(() =>
      Promise.resolve({
        ok: false,
        json: () => Promise.resolve({ message: 'Dictionary unavailable.' }),
      }),
    ));
    const user = userEvent.setup();

    render(
      <SearchTab
        currentUser={{ _id: 'user-id' }}
        flashcards={[]}
        isLoadingFlashcards={false}
        flashcardsError=""
        onFlashcardAdded={vi.fn()}
      />,
    );

    await user.type(screen.getByRole('searchbox'), 'hello');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(
      (await screen.findByRole('alert')).textContent,
    ).toContain('Dictionary unavailable.');
  });

  test('shows a flashcard API error', async () => {
    vi.stubGlobal('fetch', vi.fn((url) => {
      if (String(url).includes('dictionaryapi.dev')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([dictionaryEntry]),
        });
      }

      return Promise.resolve({
        ok: false,
        json: () => Promise.resolve({ error: 'Unable to save.' }),
      });
    }));
    const user = userEvent.setup();

    render(
      <SearchTab
        currentUser={{ _id: 'user-id' }}
        flashcards={[]}
        isLoadingFlashcards={false}
        flashcardsError=""
        onFlashcardAdded={vi.fn()}
      />,
    );

    await user.type(screen.getByRole('searchbox'), 'hello');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    await user.click(
      await screen.findByRole('button', { name: 'Save flashcard' }),
    );

    expect(
      (await screen.findByRole('alert')).textContent,
    ).toContain('Unable to save.');
  });

  test('marks an existing flashcard as saved', async () => {
    vi.stubGlobal('fetch', createFetchMock());
    const user = userEvent.setup();

    render(
      <SearchTab
        currentUser={{ _id: 'user-id' }}
        flashcards={[{ word: 'hello' }]}
        isLoadingFlashcards={false}
        flashcardsError=""
        onFlashcardAdded={vi.fn()}
      />,
    );

    await user.type(
      screen.getByRole('searchbox'),
      'hello',
    );
    await user.click(screen.getByRole('button', { name: 'Search' }));

    const savedButton = await screen.findByRole('button', {
      name: 'Saved',
    });

    expect(savedButton.disabled).toBe(true);
  });

  test('saves a new flashcard and reports it to the parent', async () => {
    const fetchMock = createFetchMock();
    vi.stubGlobal('fetch', fetchMock);
    const onFlashcardAdded = vi.fn();
    const user = userEvent.setup();

    render(
      <SearchTab
        currentUser={{ _id: 'user-id' }}
        flashcards={[]}
        isLoadingFlashcards={false}
        flashcardsError=""
        onFlashcardAdded={onFlashcardAdded}
      />,
    );

    await user.type(
      screen.getByRole('searchbox'),
      'hello',
    );
    await user.click(screen.getByRole('button', { name: 'Search' }));
    await user.click(
      await screen.findByRole('button', { name: 'Save flashcard' }),
    );

    await waitFor(() => {
      expect(onFlashcardAdded).toHaveBeenCalledOnce();
    });

    expect(
      screen.getByText('"hello" saved as a flashcard.'),
    ).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/flashcards/create',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
      }),
    );
  });
});
