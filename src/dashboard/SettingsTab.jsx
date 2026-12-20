import { useState } from "react";
import { PencilSquareIcon } from "@heroicons/react/24/outline";
import { useNavigate } from "react-router";

export default function SettingsTab({
  currentUser,
  handleUpdateEmailAddress,
  handleSignOut,
  handleDeleteAccount,
}) {
  const [error, setError] = useState("");
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [emailAddressInput, setEmailAddressInput] = useState("");
  const [isUpdatingEmail, setIsUpdatingEmail] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const navigate = useNavigate();

  const editEmailAddress = () => {
    setEmailAddressInput(currentUser.emailAddress);
    setIsEditingEmail(true);
    setError("");
  };

  const updateEmailAddress = async (event) => {
    event.preventDefault();
    setIsUpdatingEmail(true);
    setError("");

    try {
      await handleUpdateEmailAddress(
        currentUser._id,
        emailAddressInput.trim().toLowerCase(),
      );
      setIsEditingEmail(false);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsUpdatingEmail(false);
    }
  };

  const signOut = async () => {
    setError("");
    setIsSigningOut(true);

    try {
      await handleSignOut();
      navigate("/signin");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSigningOut(false);
    }
  };

  const deleteAccount = async () => {
    if (!window.confirm("Are you sure you want to delete your account?")) {
      return;
    }

    setError("");
    setIsDeletingAccount(true);

    try {
      await handleDeleteAccount(currentUser._id);
      navigate("/signin");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsDeletingAccount(false);
    }
  };

  return (
    <>
      <h1 className="text-base">
        {currentUser.firstName} {currentUser.lastName}
      </h1>

      {isEditingEmail ? (
        <form onSubmit={updateEmailAddress} className="space-y-3">
          <label htmlFor="email-address" className="block text-left">
            Email address
          </label>
          <input
            id="email-address"
            type="email"
            value={emailAddressInput}
            onChange={(event) => setEmailAddressInput(event.target.value)}
            required
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isUpdatingEmail}
              className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-500 disabled:cursor-wait disabled:opacity-60"
            >
              {isUpdatingEmail ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              onClick={() => setIsEditingEmail(false)}
              className="rounded-lg border border-gray-300 px-4 py-2 dark:border-gray-700"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="relative mx-auto w-fit max-w-full">
          <p className="break-all text-center">
            {currentUser.emailAddress}
          </p>
          <button
            type="button"
            onClick={editEmailAddress}
            aria-label="Edit email address"
            className="absolute top-1/2 left-full -translate-y-1/2 rounded-lg p-2 text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-gray-800"
          >
            <PencilSquareIcon className="h-5 w-5" />
          </button>
        </div>
      )}

      {error && <p role="alert">{error}</p>}

      <p className="font-semibold">
        <button
          type="button"
          onClick={signOut}
          disabled={isSigningOut || isDeletingAccount}
          className="cursor-pointer border-0 bg-transparent p-0 text-gray-950 underline decoration-indigo-500 underline-offset-3 hover:decoration-2 disabled:cursor-not-allowed disabled:opacity-60 dark:text-white"
        >
          {isSigningOut ? "Signing out..." : "Sign out"}
        </button>
      </p>
      <p className="font-semibold">
        <button
          type="button"
          onClick={deleteAccount}
          disabled={isSigningOut || isDeletingAccount}
          className="rounded-md border border-red-600 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 focus:ring-2 focus:ring-red-500/30 disabled:cursor-not-allowed disabled:opacity-60 dark:text-red-400 dark:hover:bg-red-950"
        >
          {isDeletingAccount ? "Deleting..." : "Delete account"}
        </button>
      </p>
    </>
  );
}
