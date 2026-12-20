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

const createFetchMock = (savedWords = []) => {
  return vi.fn((url) => {
    if (String(url).includes('dictionaryapi.dev')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([dictionaryEntry]),
      });
    }

    if (url === '/api/savedWords/create') {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({
          data: {
            _id: 'saved-word-id',
            word: 'hello',
            definitions: savedWords,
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
        savedWords={[]}
        isLoadingSavedWords={false}
        savedWordsError=""
        onSavedWordAdded={vi.fn()}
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
        savedWords={[]}
        isLoadingSavedWords={false}
        savedWordsError=""
        onSavedWordAdded={vi.fn()}
      />,
    );

    await user.type(screen.getByRole('searchbox'), 'hello');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(
      (await screen.findByRole('alert')).textContent,
    ).toContain('Dictionary unavailable.');
  });

  test('shows a saved-word API error', async () => {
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
        savedWords={[]}
        isLoadingSavedWords={false}
        savedWordsError=""
        onSavedWordAdded={vi.fn()}
      />,
    );

    await user.type(screen.getByRole('searchbox'), 'hello');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    await user.click(
      await screen.findByRole('button', { name: 'Save word' }),
    );

    expect(
      (await screen.findByRole('alert')).textContent,
    ).toContain('Unable to save.');
  });

  test('marks an existing saved word as saved', async () => {
    vi.stubGlobal('fetch', createFetchMock());
    const user = userEvent.setup();

    render(
      <SearchTab
        currentUser={{ _id: 'user-id' }}
        savedWords={[{ word: 'hello' }]}
        isLoadingSavedWords={false}
        savedWordsError=""
        onSavedWordAdded={vi.fn()}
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

  test('saves a new word and reports it to the parent', async () => {
    const fetchMock = createFetchMock();
    vi.stubGlobal('fetch', fetchMock);
    const onSavedWordAdded = vi.fn();
    const user = userEvent.setup();

    render(
      <SearchTab
        currentUser={{ _id: 'user-id' }}
        savedWords={[]}
        isLoadingSavedWords={false}
        savedWordsError=""
        onSavedWordAdded={onSavedWordAdded}
      />,
    );

    await user.type(
      screen.getByRole('searchbox'),
      'hello',
    );
    await user.click(screen.getByRole('button', { name: 'Search' }));
    await user.click(
      await screen.findByRole('button', { name: 'Save word' }),
    );

    await waitFor(() => {
      expect(onSavedWordAdded).toHaveBeenCalledOnce();
    });

    expect(
      screen.getByText('"hello" saved.'),
    ).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/savedWords/create',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
      }),
    );
  });
});
