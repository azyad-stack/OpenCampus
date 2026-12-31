import { createContext, useContext } from 'react';

export const LiveAccountContext = createContext(null);

export function useLiveAccount() {
  return useContext(LiveAccountContext);
}
