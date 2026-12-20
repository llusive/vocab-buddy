import { createContext, useContext } from 'react';

// Keep the context and hook separate from UserProvider so Fast Refresh can
// safely handle the component file

// Shared authentication state consumed by components
export const UserContext = createContext();

// Read the current authentication context from a component
export const useUserContext = () => {
  return useContext(UserContext);
};
