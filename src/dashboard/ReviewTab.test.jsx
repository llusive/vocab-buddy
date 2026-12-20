import { afterEach, describe, expect, test, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ReviewTab from './ReviewTab';

const flashcard = {
  _id: 'flashcard-id',
  word: 'serendipity',
  nextReviewAt: new Date(0).toISOString(),
  definitions: [{
    partOfSpeech: 'noun',
    definition: 'A fortunate discovery.',
  }],
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ReviewTab', () => {
  test('loads due flashcards and records a rating', async () => {
    const reviewed = vi.fn();
    const fetchMock = vi.fn((url) => {
      if (url === '/api/flashcards/flashcard-id/review') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            data: { ...flashcard, reviewCount: 1 },
          }),
        });
      }

      throw new Error(`Unexpected fetch URL: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();

    render(
      <ReviewTab
        flashcards={[flashcard]}
        isLoadingFlashcards={false}
        onFlashcardReviewed={reviewed}
      />,
    );
    expect(await screen.findByText('serendipity')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Reveal answer' }));
    expect(screen.getByText('A fortunate discovery.')).toBeTruthy();

    await user.click(
      screen.getByRole('button', { name: /GoodRemembered confidently/ }),
    );

    await waitFor(() => {
      expect(reviewed).toHaveBeenCalledWith(
        expect.objectContaining({ reviewCount: 1 }),
      );
    });

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/flashcards/flashcard-id/review',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ rating: 'good' }),
      }),
    );
    expect(screen.getByText('No flashcards are due for review.')).toBeTruthy();
  });

  test('shows an empty state when nothing is due', async () => {
    render(
      <ReviewTab
        flashcards={[]}
        isLoadingFlashcards={false}
        onFlashcardReviewed={vi.fn()}
      />,
    );

    expect(
      await screen.findByText('No flashcards are due for review.'),
    ).toBeTruthy();
  });

  test('shows review errors without advancing the queue', async () => {
    vi.stubGlobal('fetch', vi.fn(() =>
      Promise.resolve({
        ok: false,
        json: () => Promise.resolve({ error: 'Unable to review.' }),
      }),
    ));
    const user = userEvent.setup();

    render(
      <ReviewTab
        flashcards={[flashcard]}
        isLoadingFlashcards={false}
        onFlashcardReviewed={vi.fn()}
      />,
    );

    await user.click(
      await screen.findByRole('button', { name: 'Reveal answer' }),
    );
    await user.click(screen.getByRole('button', { name: /Bad/ }));

    expect((await screen.findByRole('alert')).textContent).toContain(
      'Unable to review.',
    );
  });

  test('uses the existing loading state on an initial visit', () => {
    render(
      <ReviewTab
        flashcards={[]}
        isLoadingFlashcards={true}
        onFlashcardReviewed={vi.fn()}
      />,
    );

    expect(screen.getByRole('status').textContent).toContain(
      'Loading flashcards...',
    );
  });
});
