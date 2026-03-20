import { createContext, useContext } from 'react';
import { User } from 'services/AdministrationService';

const CurrentUserContext = createContext<User | undefined>(undefined);

export const useCurrentUser = (): User => {
  const ctx = useContext(CurrentUserContext);
  if (!ctx) {
    throw new Error('Must be used inside CurrentUserProvider');
  }

  return ctx;
}

export const CurrentUserProvider = CurrentUserContext.Provider;
