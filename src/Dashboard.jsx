import { useEffect, useState } from "react";
import {
  BookmarkSquareIcon,
  Cog6ToothIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";
import { Navigate, useNavigate, useParams } from "react-router";
import { useUserContext } from "./context/userContext.js";
import { apiFetch } from "./api";
import SavedWordsTab from "./dashboard/SavedWordsTab";
import SearchTab from "./dashboard/SearchTab";
import SettingsTab from "./dashboard/SettingsTab";

const tabs = [
  { id: "search", label: "Search", Icon: MagnifyingGlassIcon },
  { id: "saved-words", label: "Saved Words", Icon: BookmarkSquareIcon },
  { id: "settings", label: "Settings", Icon: Cog6ToothIcon },
];

export default function Dashboard() {
  const { tab } = useParams();
  const navigate = useNavigate();
  // The URL, rather than local state, is the source of truth for the active tab.
  const validTab = tabs.some(({ id }) => id === tab);
  const activeTab = validTab ? tab : "settings";
  const [savedWords, setSavedWords] = useState([]);
  const [isLoadingSavedWords, setIsLoadingSavedWords] = useState(true);
  const [savedWordsError, setSavedWordsError] = useState("");
  const {
    currentUser,
    isAuthLoading,
    handleSignOut,
    handleDeleteAccount,
    handleUpdateEmailAddress,
    handleUpdatePassword,
  } = useUserContext();
  const currentUserId = currentUser?._id;

  useEffect(() => {
    // Do not request protected data until session restoration has completed.
    if (isAuthLoading || !currentUserId) {
      return;
    }

    const loadSavedWords = async () => {
      setIsLoadingSavedWords(true);
      setSavedWordsError("");

      try {
        const response = await apiFetch("/api/savedWords", {
          credentials: "include",
        });
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Unable to load saved words.");
        }

        setSavedWords(result.data);
      } catch (requestError) {
        setSavedWordsError(requestError.message);
      } finally {
        setIsLoadingSavedWords(false);
      }
    };

    loadSavedWords();
  }, [currentUserId, isAuthLoading]);

  // Keep Search and Saved Words in sync after mutations without refetching.
  const addSavedWord = (savedWord) => {
    setSavedWords((words) => [...words, savedWord]);
  };

  const removeSavedWord = (savedWordId) => {
    setSavedWords((words) =>
      words.filter((word) => word._id !== savedWordId),
    );
  };

  if (isAuthLoading) {
    return <p role="status">Loading...</p>;
  }

  if (!currentUser) {
    // This guard protects the page if the session expired or was never established.
    return <Navigate to="/signin" replace />;
  }

  if (!validTab) {
    return <Navigate to="/dashboard/settings" replace />;
  }

  return (
    <div className="relative grid min-h-screen place-items-center bg-white p-4 [--pattern-fg:var(--color-gray-950)]/5 sm:p-8 dark:bg-gray-950 dark:[--pattern-fg:var(--color-white)]/10">
      <div className="flex w-full max-w-lg flex-col rounded-2xl border border-gray-300 bg-gray-100 p-2 shadow-lg dark:border-white/20 dark:bg-white/10">
        <div className="rounded-xl bg-white p-6 text-sm/7 text-gray-700 sm:p-10 dark:bg-gray-950 dark:text-gray-300">
          <nav
            aria-label="Dashboard sections"
            className="mb-6 flex justify-center gap-3"
          >
            {tabs.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                aria-label={label}
                aria-pressed={activeTab === id}
                onClick={() => navigate(`/dashboard/${id}`)}
                className={`rounded-lg p-2 transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
                  activeTab === id
                    ? "bg-indigo-600 text-white"
                    : "text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                }`}
              >
                <Icon className="h-6 w-6" aria-hidden="true" />
              </button>
            ))}
          </nav>

          {activeTab === "search" && (
            <SearchTab
              currentUser={currentUser}
              savedWords={savedWords}
              isLoadingSavedWords={isLoadingSavedWords}
              savedWordsError={savedWordsError}
              onSavedWordAdded={addSavedWord}
            />
          )}
          {activeTab === "saved-words" && (
            <SavedWordsTab
              savedWords={savedWords}
              isLoadingSavedWords={isLoadingSavedWords}
              savedWordsError={savedWordsError}
              onSavedWordDeleted={removeSavedWord}
            />
          )}
          {activeTab === "settings" && (
            <SettingsTab
              currentUser={currentUser}
              handleUpdateEmailAddress={handleUpdateEmailAddress}
              handleUpdatePassword={handleUpdatePassword}
              handleSignOut={handleSignOut}
              handleDeleteAccount={handleDeleteAccount}
            />
          )}
        </div>
      </div>
    </div>
  );
}
