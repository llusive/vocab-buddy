import { describe, expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import StatsTab from './StatsTab';

describe('StatsTab', () => {
  test('shows aggregate flashcard statistics', () => {
    render(
      <StatsTab
        flashcards={[
          {
            reviewCount: 3,
            lapseCount: 1,
            streak: 2,
            reviewIntervalDays: 2,
            nextReviewAt: new Date(0).toISOString(),
          },
          {
            reviewCount: 1,
            lapseCount: 0,
            streak: 1,
            reviewIntervalDays: 1,
            nextReviewAt: new Date('2999-01-01').toISOString(),
          },
          {
            reviewCount: 0,
            lapseCount: 0,
            streak: 0,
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
      .toBe('2');
    expect(screen.getByText('Longest streak').nextElementSibling.textContent)
      .toBe('2');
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
});
