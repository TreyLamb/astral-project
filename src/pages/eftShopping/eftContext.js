import { createContext, useContext } from 'react';

export const EftContext = createContext(null);

export function useEft() {
  const ctx = useContext(EftContext);
  if (!ctx) throw new Error('useEft must be used inside EftShoppingApp');
  return ctx;
}

/** Minimize state for one shopping-list panel, kept in prefs so a closed panel stays closed next visit. */
export function usePanelOpen(key) {
  const { prefs, setPref } = useEft();
  const closed = prefs.listClosed || [];
  return {
    open: !closed.includes(key),
    onToggle: (open) => setPref('listClosed', open ? closed.filter((k) => k !== key) : [...closed, key]),
  };
}
