import { useState } from "react";
import { useData } from "../hooks/useData";
import { apiFetch } from "../api";
import WordCard from "./WordCard";

export default function SearchTab({
  currentUser,
  flashcards,
  isLoadingFlashcards,
  flashcardsError,
  onFlashcardAdded,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [dictionaryUrl, setDictionaryUrl] = useState(null);
  const [savingFlashcard, setSavingFlashcard] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const {
    data: dictionaryEntries,
    loading: isSearching,
    error: dictionaryError,
  } = useData(dictionaryUrl);
  // useData starts with null and API errors may return non-array payloads.
  const entries = Array.isArray(dictionaryEntries)
    ? dictionaryEntries
    : [];

  // A set keeps duplicate checks constant-time and case-insensitive.
  const flashcardNames = new Set(
    flashcards.map((flashcard) =>
      flashcard.word.trim().toLowerCase(),
    ),
  );

  const searchDictionary = async (event) => {
    event.preventDefault();
    const word = searchTerm.trim();
    if (!word) return;

    setDictionaryUrl(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`,
    );
  };

  const saveFlashcard = async (entry) => {
    setSavingFlashcard(entry.word);
    setSaveError("");
    setSaveMessage("");

    try {
      const definitions = entry.meanings.flatMap((meaning) =>
        meaning.definitions.map((definition) => ({
          partOfSpeech: meaning.partOfSpeech,
          definition: definition.definition,
          example: definition.example,
        })),
      );

      const response = await apiFetch("/api/flashcards/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          userId: currentUser._id,
          word: entry.word,
          definitions,
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to save flashcard.");
      }

      onFlashcardAdded(result.data);
      setSaveMessage(`"${entry.word}" saved as a flashcard.`);
    } catch (requestError) {
      setSaveError(requestError.message);
    } finally {
      setSavingFlashcard("");
    }
  };

  return (
    <div className="mb-6 space-y-4">
      <form onSubmit={searchDictionary} className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="dictionary-search" className="sr-only">
          Search dictionary
        </label>
        <input
          id="dictionary-search"
          type="search"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Look up a word in the dictionary"
          className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
        />
        <button
          type="submit"
          disabled={isSearching}
          className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSearching ? "Searching..." : "Search"}
        </button>
      </form>

      {dictionaryError && (
        <p role="alert" className="text-red-600 dark:text-red-400">
          {dictionaryError}
        </p>
      )}
      {saveError && (
        <p role="alert" className="text-red-600 dark:text-red-400">
          {saveError}
        </p>
      )}
      {flashcardsError && (
        <p role="alert" className="text-red-600 dark:text-red-400">
          {flashcardsError}
        </p>
      )}
      {saveMessage && (
        <p className="text-green-700 dark:text-green-400">{saveMessage}</p>
      )}

      {entries.map((entry, entryIndex) => (
        <WordCard
          key={`${entry.word}-${entryIndex}`}
          word={entry.word}
          phonetic={entry.phonetic}
          meanings={entry.meanings}
          action={
            <button
              type="button"
              onClick={() => saveFlashcard(entry)}
              disabled={
                isLoadingFlashcards ||
                savingFlashcard === entry.word ||
                flashcardNames.has(entry.word.trim().toLowerCase())
              }
              className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoadingFlashcards
                ? "Checking..."
                : savingFlashcard === entry.word
                  ? "Saving flashcard..."
                  : flashcardNames.has(entry.word.trim().toLowerCase())
                    ? "Saved"
                    : "Save flashcard"}
            </button>
          }
        />
      ))}
    </div>
  );
}
