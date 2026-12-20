import { createContext, useContext } from 'react';

// Keep the context and hook separate from UserProvider so Fast Refresh can
// safely handle the component file

// Shared authentication state consumed by components.
export const UserContext = createContext();

// Read the nearest provider without passing auth props through every level.
export const useUserContext = () => {
  return useContext(UserContext);
};
