import { useEffect, useRef, useState } from "react";
import WordCard from "./WordCard";
import { apiFetch } from "../api";
import { groupDefinitionsByPartOfSpeech } from "./groupDefinitionsByPartOfSpeech";

const MIN_BATCH_SIZE = 2;
const MAX_BATCH_SIZE = 4;
const ESTIMATED_CARD_HEIGHT = 520;

// Keep the initial DOM small while using taller viewports to show more cards.
const getBatchSize = () => Math.min(
  MAX_BATCH_SIZE,
  Math.max(
    MIN_BATCH_SIZE,
    Math.ceil(window.innerHeight / ESTIMATED_CARD_HEIGHT),
  ),
);

export default function FlashcardsTab({
  flashcards,
  isLoadingFlashcards,
  flashcardsError,
  onFlashcardDeleted,
}) {
  const [deleteError, setDeleteError] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [batchSize] = useState(getBatchSize);
  const [visibleCount, setVisibleCount] = useState(batchSize);
  const loadMoreRef = useRef(null);
  const normalizedSearchTerm = searchTerm.trim().toLowerCase();
  const filteredFlashcards = flashcards.filter((flashcard) =>
    flashcard.word.toLowerCase().includes(normalizedSearchTerm),
  );
  const supportsIntersectionObserver = (
    typeof IntersectionObserver !== "undefined"
  );
  // Browsers without IntersectionObserver retain a complete, usable list.
  const displayedFlashcards = supportsIntersectionObserver
    ? filteredFlashcards.slice(0, visibleCount)
    : filteredFlashcards;

  useEffect(() => {
    const sentinel = loadMoreRef.current;
    if (
      !supportsIntersectionObserver ||
      !sentinel ||
      visibleCount >= filteredFlashcards.length
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;

        // Disconnect before appending so one intersection loads exactly one batch.
        observer.disconnect();
        setVisibleCount((count) =>
          Math.min(
            count + batchSize,
            filteredFlashcards.length,
          )
        );
      },
      { threshold: 0 },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [
    batchSize,
    filteredFlashcards.length,
    supportsIntersectionObserver,
    visibleCount,
  ]);

  const deleteFlashcard = async (flashcardId) => {
    // Track the specific record so other remove buttons remain usable.
    setDeletingId(flashcardId);
    setDeleteError("");

    try {
      const response = await apiFetch(`/api/flashcards/${flashcardId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to delete flashcard.");
      }

      onFlashcardDeleted(flashcardId);
    } catch (requestError) {
      setDeleteError(requestError.message);
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="space-y-4 text-left">
      <div>
        <label htmlFor="flashcard-search" className="sr-only">
          Search flashcards
        </label>
        <input
          id="flashcard-search"
          type="search"
          value={searchTerm}
          onChange={(event) => {
            setSearchTerm(event.target.value);
            setVisibleCount(batchSize);
          }}
          placeholder="Look up a flashcard word"
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
        />
      </div>

      {isLoadingFlashcards && <p role="status">Loading flashcards...</p>}
      {(flashcardsError || deleteError) && (
        <p role="alert" className="text-red-600 dark:text-red-400">
          {flashcardsError || deleteError}
        </p>
      )}
      {!isLoadingFlashcards && flashcards.length === 0 && (
        <p>No flashcards yet.</p>
      )}
      {!isLoadingFlashcards &&
        flashcards.length > 0 &&
        filteredFlashcards.length === 0 && (
          <p>No flashcards match your search.</p>
        )}

      {displayedFlashcards.map((flashcard, index) => (
        <div
          key={flashcard._id}
          className="flashcard-list-card rounded-lg border border-gray-300 p-4 dark:border-gray-700"
          style={{
            "--card-delay": `${Math.min(
              index % batchSize,
              6,
            ) * 45}ms`,
          }}
        >
          <WordCard
            word={flashcard.word}
            meanings={groupDefinitionsByPartOfSpeech(
              flashcard.definitions,
            )}
            action={
              <button
                type="button"
                onClick={() => deleteFlashcard(flashcard._id)}
                disabled={deletingId === flashcard._id}
                className="mt-3 rounded-md border border-red-600 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 focus:ring-2 focus:ring-red-500/30 disabled:cursor-wait disabled:opacity-60 dark:text-red-400 dark:hover:bg-red-950"
              >
                {deletingId === flashcard._id ? "Removing..." : "Remove"}
              </button>
            }
          />
        </div>
      ))}
      {supportsIntersectionObserver &&
        visibleCount < filteredFlashcards.length && (
          <div ref={loadMoreRef} aria-hidden="true" className="h-1" />
        )}
    </div>
  );
}
