import { useState } from "react";
import WordCard from "./WordCard";
import { apiFetch } from "../api";

export default function SavedWordsTab({
  savedWords,
  isLoadingSavedWords,
  savedWordsError,
  onSavedWordDeleted,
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

  const deleteSavedWord = async (savedWordId) => {
    // Track the specific record so other remove buttons remain usable.
    setDeletingId(savedWordId);
    setDeleteError("");

    try {
      const response = await apiFetch(`/api/savedWords/${savedWordId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to delete saved word.");
      }

      onSavedWordDeleted(savedWordId);
    } catch (requestError) {
      setDeleteError(requestError.message);
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="space-y-4 text-left">
      {isLoadingSavedWords && <p role="status">Loading words...</p>}
      {(savedWordsError || deleteError) && (
        <p role="alert" className="text-red-600 dark:text-red-400">
          {savedWordsError || deleteError}
        </p>
      )}
      {!isLoadingSavedWords && savedWords.length === 0 && (
        <p>No saved words yet.</p>
      )}

      {savedWords.map((savedWord) => (
        <div
          key={savedWord._id}
          className="rounded-lg border border-gray-300 p-4 dark:border-gray-700"
        >
          <WordCard
            word={savedWord.word}
            meanings={groupDefinitionsByPartOfSpeech(
              savedWord.definitions,
            )}
            action={
              <button
                type="button"
                onClick={() => deleteSavedWord(savedWord._id)}
                disabled={deletingId === savedWord._id}
                className="mt-3 rounded-md border border-red-600 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 focus:ring-2 focus:ring-red-500/30 disabled:cursor-wait disabled:opacity-60 dark:text-red-400 dark:hover:bg-red-950"
              >
                {deletingId === savedWord._id ? "Removing..." : "Remove"}
              </button>
            }
          />
        </div>
      ))}
    </div>
  );
}
