import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import StatsTab from './StatsTab';

afterEach(() => {
  vi.useRealTimers();
});

describe('StatsTab', () => {
  test('shows aggregate flashcard statistics', () => {
    render(
      <StatsTab
        flashcards={[
          {
            reviewCount: 3,
            lapseCount: 1,
            streak: 0,
            bestStreak: 5,
            reviewIntervalDays: 2,
            nextReviewAt: new Date(0).toISOString(),
          },
          {
            reviewCount: 1,
            lapseCount: 0,
            streak: 1,
            bestStreak: 2,
            reviewIntervalDays: 1,
            nextReviewAt: new Date('2999-01-01').toISOString(),
          },
          {
            reviewCount: 0,
            lapseCount: 0,
            streak: 0,
            bestStreak: 0,
            reviewIntervalDays: 0,
            nextReviewAt: new Date(0).toISOString(),
          },
        ]}
        isLoadingFlashcards={false}
        flashcardsError=""
      />,
    );

    expect(screen.getByText('Total cards').nextElementSibling.textContent)
      .toBe('3');
    expect(screen.getByText('Due now').nextElementSibling.textContent)
      .toBe('2');
    expect(screen.getByText('Total reviews').nextElementSibling.textContent)
      .toBe('4');
    expect(screen.getByText('1 lapse')).toBeTruthy();
    expect(screen.getByText('Average interval').nextElementSibling.textContent)
      .toBe('1.5 days');
    expect(screen.getByText('Active streaks').nextElementSibling.textContent)
      .toBe('1');
    expect(screen.getByText('Longest streak').nextElementSibling.textContent)
      .toBe('5');
    expect(screen.getByText('2 reviewed at least once')).toBeTruthy();
  });

  test('shows loading, error, and empty states', () => {
    const { rerender } = render(
      <StatsTab
        flashcards={[]}
        isLoadingFlashcards={true}
        flashcardsError=""
      />,
    );

    expect(screen.getByRole('status').textContent).toContain(
      'Loading flashcard stats...',
    );

    rerender(
      <StatsTab
        flashcards={[]}
        isLoadingFlashcards={false}
        flashcardsError="Unable to load stats."
      />,
    );
    expect(screen.getByRole('alert').textContent).toContain(
      'Unable to load stats.',
    );

    rerender(
      <StatsTab
        flashcards={[]}
        isLoadingFlashcards={false}
        flashcardsError=""
      />,
    );
    expect(
      screen.getByText('Save your first flashcard to start tracking progress.'),
    ).toBeTruthy();
  });

  test('updates the due count as time passes', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));

    render(
      <StatsTab
        flashcards={[{
          nextReviewAt: new Date('2026-01-01T00:00:30Z').toISOString(),
          reviewCount: 0,
          lapseCount: 0,
          streak: 0,
          bestStreak: 0,
          reviewIntervalDays: 0,
        }]}
        isLoadingFlashcards={false}
        flashcardsError=""
      />,
    );

    expect(screen.getByText('Due now').nextElementSibling.textContent).toBe('0');

    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(screen.getByText('Due now').nextElementSibling.textContent).toBe('1');
  });
});
