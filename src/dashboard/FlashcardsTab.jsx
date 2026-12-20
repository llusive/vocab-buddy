import { useState } from "react";
import WordCard from "./WordCard";
import { apiFetch } from "../api";

export default function FlashcardsTab({
  flashcards,
  isLoadingFlashcards,
  flashcardsError,
  onFlashcardDeleted,
}) {
  const [deleteError, setDeleteError] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const groupDefinitionsByPartOfSpeech = (definitions) =>
    // Dictionary definitions are stored flat but displayed in meaning groups.
    definitions.reduce((groups, definition) => {
      const partOfSpeech =
        definition.partOfSpeech || "uncategorised";
      const existingGroup = groups.find(
        (group) => group.partOfSpeech === partOfSpeech,
      );

      if (existingGroup) {
        existingGroup.definitions.push(definition);
      } else {
        groups.push({
          partOfSpeech,
          definitions: [definition],
        });
      }

      return groups;
    }, []);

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
      {isLoadingFlashcards && <p role="status">Loading flashcards...</p>}
      {(flashcardsError || deleteError) && (
        <p role="alert" className="text-red-600 dark:text-red-400">
          {flashcardsError || deleteError}
        </p>
      )}
      {!isLoadingFlashcards && flashcards.length === 0 && (
        <p>No flashcards yet.</p>
      )}

      {flashcards.map((flashcard) => (
        <div
          key={flashcard._id}
          className="rounded-lg border border-gray-300 p-4 dark:border-gray-700"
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
    </div>
  );
}
