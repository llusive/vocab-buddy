import { useState } from "react";
import { useFormInput } from "./hooks/useFormInput";
import { useUserContext } from "./context/userContext.js";

import { Link, Navigate, useNavigate } from "react-router";

const inputClassName =
  "h-11 w-full rounded-lg border border-gray-300 bg-gray-50 px-3 text-sm text-gray-900 outline-none focus:border-gray-300 focus:ring-2 focus:ring-gray-300 dark:border-white/20 dark:bg-gray-900 dark:text-white dark:focus:border-white/20 dark:focus:ring-white/20";

export default function SignUpForm() {
  const [firstNameInputProps, resetFirstName] = useFormInput("");
  const [lastNameInputProps, resetLastName] = useFormInput("");
  const [userEmailInputProps, resetEmail] = useFormInput("");
  const [userPasswordInputProps, resetPassword] = useFormInput("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    currentUser,
    isAuthLoading,
    authError,
    handleUpdateUsers
  } = useUserContext();
  const navigate = useNavigate();

  const handleSignUp = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      await handleUpdateUsers({
        firstName: firstNameInputProps.value.trim(),
        lastName: lastNameInputProps.value.trim(),
        emailAddress: userEmailInputProps.value.trim().toLowerCase(),
        password: userPasswordInputProps.value,
      });

      resetFirstName();
      resetLastName();
      resetEmail();
      resetPassword();
      setSuccess("Account created successfully.");
      // Account creation does not issue a login cookie; sign-in is a separate step.
      navigate("/signin");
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
    // Authenticated users should not create another account from this page.
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="relative grid min-h-screen place-items-center bg-white p-4 [--pattern-fg:var(--color-gray-950)]/5 sm:p-8 dark:bg-gray-950 dark:[--pattern-fg:var(--color-white)]/10">
          <div className="flex w-full max-w-lg flex-col rounded-2xl border border-gray-300 bg-gray-100 p-2 shadow-lg dark:border-white/20 dark:bg-white/10">
            <div className="rounded-xl bg-white p-6 text-sm/7 text-gray-700 sm:p-10 dark:bg-gray-950 dark:text-gray-300">
              <h1 className="text-base">Sign Up</h1>
              <div className="space-y-6">
                <form onSubmit={handleSignUp}>
                  <ul className="space-y-3">
                    <li>
                      <label className="block text-left">
                        First name:
                        <br />
                        <input
                          {...firstNameInputProps}
                          className={inputClassName}
                          required
                        />
                      </label>
                    </li>
                    <li>
                      <label className="block text-left">
                        Last name:
                        <br />
                        <input
                          {...lastNameInputProps}
                          className={inputClassName}
                          required
                        />
                      </label>
                    </li>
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
                    {isSubmitting ? "Signing up..." : "Sign up"}
                  </button>
                </form>
              </div>
              <hr className="my-6 w-full border-(--pattern-fg)" />
              <p className="mb-3">Already have an account?</p>
              <p className="font-semibold">
                <Link
                  to="/signin"
                  className="text-gray-950 underline decoration-indigo-500 underline-offset-3 hover:decoration-2 dark:text-white"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>
    </div>
  );
}
