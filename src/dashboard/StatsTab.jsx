import { useEffect, useState } from "react";

const StatCard = ({ label, value, detail, index }) => (
  <div
    className="stats-card rounded-lg border border-gray-300 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900"
    style={{ "--card-delay": `${index * 45}ms` }}
  >
    <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
    <p className="mt-1 text-2xl font-semibold text-gray-950 dark:text-white">
      {value}
    </p>
    {detail && (
      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
        {detail}
      </p>
    )}
  </div>
);

const formatInterval = (days) => {
  if (days === 0) return "0 days";
  if (days < 1) return `${Math.round(days * 24 * 60)} min`;
  return `${days.toFixed(1).replace(/\.0$/, "")} days`;
};

export default function StatsTab({
  flashcards,
  isLoadingFlashcards,
  flashcardsError,
}) {
  const [statsTime, setStatsTime] = useState(() => Date.now());

  useEffect(() => {
    // Recalculate due-card counts as scheduled cards become eligible.
    const intervalId = window.setInterval(() => {
      setStatsTime(Date.now());
    }, 60_000);

    return () => window.clearInterval(intervalId);
  }, []);

  const totalCards = flashcards.length;
  const reviewedCards = flashcards.filter(
    (flashcard) => Number(flashcard.reviewCount) > 0,
  ).length;
  const dueCards = flashcards.filter(
    (flashcard) =>
      new Date(flashcard.nextReviewAt).getTime() <= statsTime,
  ).length;
  const totalReviews = flashcards.reduce(
    (total, flashcard) => total + Number(flashcard.reviewCount || 0),
    0,
  );
  const totalLapses = flashcards.reduce(
    (total, flashcard) => total + Number(flashcard.lapseCount || 0),
    0,
  );
  const activeStreakCards = flashcards.filter(
    (flashcard) => Number(flashcard.streak) > 0,
  ).length;
  // Current streaks reset after lapses; bestStreak preserves the historical peak.
  const longestStreak = flashcards.reduce(
    (longest, flashcard) =>
      Math.max(longest, Number(flashcard.bestStreak || 0)),
    0,
  );
  const reviewedIntervals = flashcards
    .filter((flashcard) => Number(flashcard.reviewCount) > 0)
    .map((flashcard) => Number(flashcard.reviewIntervalDays || 0));
  const averageInterval = reviewedIntervals.length > 0
    ? reviewedIntervals.reduce((total, interval) => total + interval, 0) /
      reviewedIntervals.length
    : 0;

  if (isLoadingFlashcards) {
    return <p role="status">Loading flashcard stats...</p>;
  }

  if (flashcardsError) {
    return (
      <p role="alert" className="text-red-600 dark:text-red-400">
        {flashcardsError}
      </p>
    );
  }

  return (
    <div className="space-y-5 text-left">
      <div>
        <h2 className="text-lg font-semibold">Flashcard stats</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          A snapshot of your collection and review progress.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatCard
          index={0}
          label="Total cards"
          value={totalCards}
          detail={`${reviewedCards} reviewed at least once`}
        />
        <StatCard
          index={1}
          label="Due now"
          value={dueCards}
          detail={dueCards === 0 ? "All caught up" : "Ready to review"}
        />
        <StatCard
          index={2}
          label="Total reviews"
          value={totalReviews}
          detail={`${totalLapses} ${totalLapses === 1 ? "lapse" : "lapses"}`}
        />
        <StatCard
          index={3}
          label="Average interval"
          value={formatInterval(averageInterval)}
          detail="Across reviewed cards"
        />
        <StatCard
          index={4}
          label="Active streaks"
          value={activeStreakCards}
          detail="Cards with a current streak"
        />
        <StatCard
          index={5}
          label="Longest streak"
          value={longestStreak}
          detail="Best streak on any card"
        />
      </div>

      {totalCards === 0 && (
        <p className="text-center text-sm text-gray-500 dark:text-gray-400">
          Save your first flashcard to start tracking progress.
        </p>
      )}
    </div>
  );
}
