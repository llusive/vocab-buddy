import { useState } from "react";
import { useFormInput } from "./hooks/useFormInput";
import { useUserContext } from "./context/userContext.js";

import { Link, Navigate, useNavigate } from "react-router";

const inputClassName =
  "h-11 w-full rounded-lg border border-gray-300 bg-gray-50 px-3 text-sm text-gray-900 outline-none focus:border-gray-300 focus:ring-2 focus:ring-gray-300 dark:border-white/20 dark:bg-gray-900 dark:text-white dark:focus:border-white/20 dark:focus:ring-white/20";

export default function SignIn() {
  const [userEmailInputProps, resetEmail] = useFormInput("");
  const [userPasswordInputProps, resetPassword] = useFormInput("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    currentUser,
    isAuthLoading,
    authError,
    handleUpdateUser
  } = useUserContext();
  const navigate = useNavigate();

  const handleSignIn = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      await handleUpdateUser({
        emailAddress: userEmailInputProps.value.trim().toLowerCase(),
        password: userPasswordInputProps.value,
      });

      resetEmail();
      resetPassword();
      setSuccess("Account signed in successfully.");
      // UserProvider has already verified the cookie-backed session here.
      navigate("/dashboard");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isAuthLoading) {
    return <p role="status">Loading...</p>;
  }

  if (currentUser) {
    // Authenticated users should not remain on a public sign-in page.
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="relative grid min-h-screen place-items-center bg-white p-4 [--pattern-fg:var(--color-gray-950)]/5 sm:p-8 dark:bg-gray-950 dark:[--pattern-fg:var(--color-white)]/10">
          <div className="flex w-full max-w-lg flex-col rounded-2xl border border-gray-300 bg-gray-100 p-2 shadow-lg dark:border-white/20 dark:bg-white/10">
            <div className="rounded-xl bg-white p-6 text-sm/7 text-gray-700 sm:p-10 dark:bg-gray-950 dark:text-gray-300">
              <h1 className="text-base">Sign In</h1>
              <div className="space-y-6">
                <form onSubmit={handleSignIn}>
                  <ul className="space-y-3">
                    <li>
                      <label className="block text-left">
                        Email:
                        <br />
                        <input
                          type="email"
                          {...userEmailInputProps}
                          className={inputClassName}
                          required
                        />
                      </label>
                    </li>
                    <li>
                      <label className="block text-left">
                        Password:
                        <br />
                        <input
                          type="password"
                          {...userPasswordInputProps}
                          className={inputClassName}
                          required
                        />
                      </label>
                    </li>
                  </ul>
                  {(error || authError) && (
                    <p role="alert">{error || authError}</p>
                  )}
                  {success && <p role="status">{success}</p>}
                  <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Signing in..." : "Sign in"}
                  </button>
                </form>
              </div>
              <hr className="my-6 w-full border-(--pattern-fg)" />
              <p className="mb-3">Don't have an account?</p>
              <p className="font-semibold">
                <Link
                  to="/signup"
                  className="text-gray-950 underline decoration-indigo-500 underline-offset-3 hover:decoration-2 dark:text-white"
                >
                  Sign up
                </Link>
              </p>
            </div>
          </div>
    </div>
  );
}
