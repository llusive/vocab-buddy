'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '../api';
import { UserContext } from './userContext';

export const UserProvider = (props) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  // Restore the authenticated user from the HTTP-only cookie after refresh
  useEffect(() => {
    const handleUnauthorized = () => {
      setCurrentUser(null);
      setAuthError("");
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);

    fetch('/api/users/me', {
      credentials: 'include',
    })
      .then(async response => {
        if (response.status === 401) {
          return null;
        }

        if (!response.ok) {
          throw new Error('Unable to verify your session. Try again later.');
        }

        return response.json();
      })
      .then(result => {
        setCurrentUser(result?.data ?? null);
      })
      .catch(error => {
        setCurrentUser(null);
        setAuthError(error.message);
      })
      .finally(() => {
        setIsAuthLoading(false);
      });
    return () => {
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
    };
  }, []);

  // Create an account without automatically logging the user in
  const handleUpdateUsers = async (user) => {
    const response = await apiFetch('/api/users/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Unable to create account.');
    }

    return result.data;
  };

  // Login sets the authentication cookie and stores the public user data
  const handleUpdateUser = async (credentials) => {
    const response = await apiFetch('/api/users/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(credentials),
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Unable to sign in.');
    }

    const user = result.data;
    setAuthError("");
    setCurrentUser(user);
    return user;
  };

  // Update the authenticated user's email and refresh local user state
  const handleUpdateEmailAddress = async (userId, emailAddress) => {
    const response = await apiFetch(`/api/users/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ emailAddress }),
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Unable to update email address.');
    }

    setCurrentUser(result.data);
    return result.data;
  };

  // Verify the current password and replace it with a new password.
  const handleUpdatePassword = async (userId, passwords) => {
    const response = await apiFetch(`/api/users/${userId}/password`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(passwords),
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Unable to update password.');
    }

    setCurrentUser(result.data);
    return result.data;
  };

  // Clear the server cookie and local authentication state
  const handleSignOut = async () => {
    const response = await apiFetch('/api/users/logout', {
      method: 'POST',
      credentials: 'include',
    });

    if (!response.ok) {
      const result = await response.json();
      throw new Error(result.error || 'Unable to sign out.');
    }

    setCurrentUser(null);
  };

  // Delete the account, then clear the authentication session
  const handleDeleteAccount = async (userId) => {
    const response = await apiFetch(`/api/users/${userId}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Unable to delete account.');
    }

    await handleSignOut();
  };

  return (
    <UserContext.Provider
      value={{
        handleUpdateUsers,
        currentUser,
        isAuthLoading,
        authError,
        handleUpdateUser,
        handleUpdateEmailAddress,
        handleUpdatePassword,
        handleSignOut,
        handleDeleteAccount
      }}
    >
      {props.children}
    </UserContext.Provider>
  );
};
