import { useState } from "react";
import { PencilSquareIcon } from "@heroicons/react/24/outline";
import { useNavigate } from "react-router";

export default function SettingsTab({
  currentUser,
  handleUpdateEmailAddress,
  handleUpdatePassword,
  handleSignOut,
  handleDeleteAccount,
}) {
  const [error, setError] = useState("");
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [emailAddressInput, setEmailAddressInput] = useState("");
  const [isUpdatingEmail, setIsUpdatingEmail] = useState(false);
  const [isEditingPassword, setIsEditingPassword] = useState(false);
  const [currentPasswordInput, setCurrentPasswordInput] = useState("");
  const [newPasswordInput, setNewPasswordInput] = useState("");
  const [confirmPasswordInput, setConfirmPasswordInput] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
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

  const editPassword = () => {
    setCurrentPasswordInput("");
    setNewPasswordInput("");
    setConfirmPasswordInput("");
    setIsEditingPassword(true);
    setError("");
  };

  const cancelPasswordEdit = () => {
    setIsEditingPassword(false);
    setError("");
  };

  const updatePassword = async (event) => {
    event.preventDefault();
    setError("");

    // The server receives only confirmed password changes.
    if (newPasswordInput !== confirmPasswordInput) {
      setError("New passwords do not match.");
      return;
    }

    setIsUpdatingPassword(true);

    try {
      await handleUpdatePassword(currentUser._id, {
        currentPassword: currentPasswordInput,
        newPassword: newPasswordInput,
      });
      setIsEditingPassword(false);
      setCurrentPasswordInput("");
      setNewPasswordInput("");
      setConfirmPasswordInput("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsUpdatingPassword(false);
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
              className="rounded-md border border-indigo-600 px-3 py-1.5 text-sm font-medium text-indigo-600 hover:bg-indigo-50 focus:ring-2 focus:ring-indigo-500/30 disabled:cursor-wait disabled:opacity-60 dark:text-indigo-400 dark:hover:bg-gray-800"
            >
              {isUpdatingEmail ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              onClick={() => setIsEditingEmail(false)}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:ring-2 focus:ring-gray-300/40 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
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

      {isEditingPassword ? (
        <form onSubmit={updatePassword} className="mt-6 space-y-3">
          <label htmlFor="current-password" className="block text-left">
            Current password
          </label>
          <input
            id="current-password"
            type="password"
            value={currentPasswordInput}
            onChange={(event) =>
              setCurrentPasswordInput(event.target.value)
            }
            required
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />

          <label htmlFor="new-password" className="block text-left">
            New password
          </label>
          <input
            id="new-password"
            type="password"
            value={newPasswordInput}
            onChange={(event) => setNewPasswordInput(event.target.value)}
            required
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />

          <label htmlFor="confirm-password" className="block text-left">
            Confirm new password
          </label>
          <input
            id="confirm-password"
            type="password"
            value={confirmPasswordInput}
            onChange={(event) =>
              setConfirmPasswordInput(event.target.value)
            }
            required
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isUpdatingPassword}
              className="rounded-md border border-indigo-600 px-3 py-1.5 text-sm font-medium text-indigo-600 hover:bg-indigo-50 focus:ring-2 focus:ring-indigo-500/30 disabled:cursor-wait disabled:opacity-60 dark:text-indigo-400 dark:hover:bg-gray-800"
            >
              {isUpdatingPassword ? "Updating..." : "Update password"}
            </button>
            <button
              type="button"
              onClick={cancelPasswordEdit}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:ring-2 focus:ring-gray-300/40 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={editPassword}
          className="mt-6 rounded-md border border-indigo-600 px-3 py-1.5 text-sm font-medium text-indigo-600 hover:bg-indigo-50 focus:ring-2 focus:ring-indigo-500/30 dark:text-indigo-400 dark:hover:bg-gray-800"
        >
          Change password
        </button>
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
