import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { fetchPublicGuest } from '../services/apiClient';

const GuestContext = createContext({
  guestCode: '',
  guest: null,
  isLoadingGuest: false,
  refreshGuest: async () => {},
});

export function GuestProvider({ children }) {
  const location = useLocation();
  const [guestCode, setGuestCode] = useState(() => {
    if (typeof window === 'undefined') return '';
    const sp = new URLSearchParams(window.location.search);
    return (sp.get('guest') || '').trim().toUpperCase();
  });
  const [guest, setGuest] = useState(null);
  const [isLoadingGuest, setIsLoadingGuest] = useState(false);

  // Sync guestCode whenever URL ?guest= parameter is present
  useEffect(() => {
    if (location.pathname.startsWith('/admin')) return;
    const sp = new URLSearchParams(location.search);
    const paramCode = (sp.get('guest') || '').trim().toUpperCase();
    if (paramCode) {
      setGuestCode(paramCode);
    } else if (location.pathname === '/' && !location.search) {
      // Visiting plain root "/" without ?guest clears previous guest preview
      setGuestCode('');
      setGuest(null);
    }
  }, [location.pathname, location.search]);

  const loadGuest = useCallback(async (codeToLoad) => {
    if (!codeToLoad) {
      setGuest(null);
      return;
    }
    setIsLoadingGuest(true);
    try {
      const res = await fetchPublicGuest(codeToLoad);
      setGuest(res.guest || null);
    } catch {
      setGuest(null);
    } finally {
      setIsLoadingGuest(false);
    }
  }, []);

  useEffect(() => {
    loadGuest(guestCode);
  }, [guestCode, loadGuest]);

  const refreshGuest = useCallback(() => loadGuest(guestCode), [guestCode, loadGuest]);

  const value = useMemo(
    () => ({
      guestCode,
      guest,
      isLoadingGuest,
      refreshGuest,
    }),
    [guestCode, guest, isLoadingGuest, refreshGuest]
  );

  return <GuestContext.Provider value={value}>{children}</GuestContext.Provider>;
}

export function useGuest() {
  return useContext(GuestContext);
}
