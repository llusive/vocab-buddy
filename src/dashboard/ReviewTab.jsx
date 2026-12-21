import { useEffect, useRef, useState } from "react";
import { apiFetch } from "../api";
import WordCard from "./WordCard";
import { groupDefinitionsByPartOfSpeech } from "./groupDefinitionsByPartOfSpeech";

const ratings = [
  {
    value: "bad",
    label: "Bad",
    description: "Could not remember",
    className: "border-red-600 text-red-700 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-950",
  },
  {
    value: "unsure",
    label: "Unsure",
    description: "Took some effort",
    className: "border-amber-600 text-amber-700 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-950",
  },
  {
    value: "good",
    label: "Good",
    description: "Remembered confidently",
    className: "border-green-600 text-green-700 hover:bg-green-50 dark:text-green-300 dark:hover:bg-green-950",
  },
];

const MAX_BACKING_CARDS = 3;

export default function ReviewTab({
  flashcards,
  isLoadingFlashcards,
  onFlashcardReviewed,
}) {
  const [isReviewing, setIsReviewing] = useState(false);
  const [isAnswerVisible, setIsAnswerVisible] = useState(false);
  const [reviewUpdates, setReviewUpdates] = useState({});
  const [error, setError] = useState("");
  const [queueTime, setQueueTime] = useState(() => Date.now());
  const [isExiting, setIsExiting] = useState(false);
  const exitTimerRef = useRef(null);

  useEffect(() => {
    // Refresh the client queue clock so newly due cards appear without navigation.
    const intervalId = window.setInterval(() => {
      setQueueTime(Date.now());
    }, 60_000);

    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => () => {
    window.clearTimeout(exitTimerRef.current);
  }, []);

  const dueFlashcards = flashcards
    // Local updates win until the dashboard refreshes the shared collection.
    .map((flashcard) =>
      reviewUpdates[flashcard._id] || flashcard
    )
    .filter((flashcard) =>
      new Date(flashcard.nextReviewAt).getTime() <= queueTime
    )
    .sort((first, second) =>
      new Date(first.nextReviewAt) - new Date(second.nextReviewAt)
    );
  const currentFlashcard = dueFlashcards[0];
  const stackDepth = Math.min(
    MAX_BACKING_CARDS,
    Math.max(0, dueFlashcards.length - 1),
  );

  const submitReview = async (rating) => {
    if (!currentFlashcard) return;

    setIsReviewing(true);
    setError("");

    try {
      const response = await apiFetch(
        `/api/flashcards/${currentFlashcard._id}/review`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ rating }),
        },
      );
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to record review.");
      }

      setIsExiting(true);
      // Advance the queue after the exit animation, not before.
      exitTimerRef.current = window.setTimeout(() => {
        setReviewUpdates((updates) => ({
          ...updates,
          [currentFlashcard._id]: result.data,
        }));
        setIsAnswerVisible(false);
        setIsExiting(false);
        setIsReviewing(false);
        onFlashcardReviewed(result.data);
      }, 220);
    } catch (requestError) {
      setError(requestError.message);
      setIsReviewing(false);
    }
  };

  if (isLoadingFlashcards) {
    return <p role="status">Loading flashcards...</p>;
  }

  if (error && !currentFlashcard) {
    return (
      <p role="alert" className="text-red-600 dark:text-red-400">
        {error}
      </p>
    );
  }

  if (!currentFlashcard) {
    return (
      <div
        className="flex min-h-72 flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-8 text-center dark:border-gray-700 dark:bg-gray-900/40"
        aria-live="polite"
      >
        <h2 className="text-lg font-semibold">All caught up</h2>
        <p className="mt-1 text-gray-500 dark:text-gray-400">
          No flashcards are due for review.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {error && (
        <p role="alert" className="text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      <p
        className="text-center text-sm text-gray-500 dark:text-gray-400"
        aria-live="polite"
      >
        {dueFlashcards.length} due
      </p>

      <div
        className="relative"
        style={{ paddingTop: `${stackDepth * 7}px` }}
      >
        {Array.from({ length: stackDepth }, (_, index) => (
          <div
            key={index}
            className="review-stack-layer absolute inset-x-0 rounded-xl border border-gray-300 bg-white dark:border-gray-700 dark:bg-gray-950"
            data-testid="review-stack-layer"
            aria-hidden="true"
            style={{
              // Backing cards remain capped visually regardless of queue length.
              top: `${index * 7}px`,
              transform: `scale(${1 - (stackDepth - index) * 0.015})`,
              zIndex: index,
              "--stack-delay": `${index * 45}ms`,
              "--stack-opacity": 0.75 - (stackDepth - index - 1) * 0.25,
            }}
          />
        ))}

        <div
          key={currentFlashcard._id}
          className={`review-card relative z-10 flex min-h-72 flex-col rounded-xl border border-gray-300 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-950 ${
            isExiting ? "review-card--exiting" : ""
          }`}
        >
          <h2 className="text-center text-2xl font-semibold">
            {currentFlashcard.word}
          </h2>

          {isAnswerVisible ? (
            <div className="review-answer mt-5 flex flex-1 flex-col">
              <div className="flex-1">
                <WordCard
                  word=""
                  meanings={groupDefinitionsByPartOfSpeech(
                    currentFlashcard.definitions,
                  )}
                />
              </div>
              <div className="mt-6 grid gap-2 sm:grid-cols-3">
                {ratings.map((rating) => (
                  <button
                    key={rating.value}
                    type="button"
                    disabled={isReviewing}
                    onClick={() => submitReview(rating.value)}
                    className={`rounded-lg border px-3 py-2 font-medium disabled:cursor-wait disabled:opacity-60 ${rating.className}`}
                  >
                    <span className="block">{rating.label}</span>
                    <span className="block text-xs font-normal">
                      {rating.description}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-1 items-end">
              <button
                type="button"
                onClick={() => setIsAnswerVisible(true)}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-500"
              >
                Reveal answer
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
