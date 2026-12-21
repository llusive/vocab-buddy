import { useEffect, useState } from "react";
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

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setQueueTime(Date.now());
    }, 60_000);

    return () => window.clearInterval(intervalId);
  }, []);

  const dueFlashcards = flashcards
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

      setReviewUpdates((updates) => ({
        ...updates,
        [currentFlashcard._id]: result.data,
      }));
      setIsAnswerVisible(false);
      onFlashcardReviewed(result.data);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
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
      <div className="py-6 text-center">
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
      <p className="text-center text-sm text-gray-500 dark:text-gray-400">
        {dueFlashcards.length} due
      </p>

      <div className="rounded-lg border border-gray-300 p-5 dark:border-gray-700">
        <h2 className="text-center text-2xl font-semibold">
          {currentFlashcard.word}
        </h2>

        {isAnswerVisible ? (
          <div className="mt-5">
            <WordCard
              word=""
              meanings={groupDefinitionsByPartOfSpeech(
                currentFlashcard.definitions,
              )}
            />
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
          <button
            type="button"
            onClick={() => setIsAnswerVisible(true)}
            className="mt-5 w-full rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-500"
          >
            Reveal answer
          </button>
        )}
      </div>
    </div>
  );
}
