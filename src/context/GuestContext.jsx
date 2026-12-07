import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { fetchPublicGuest } from '../services/apiClient';
import { formatGuestUrlSlug } from '../utils/qrUtils';

const GuestContext = createContext({
  guestCode: '',
  guestSlug: '',
  guest: null,
  isLoadingGuest: false,
  refreshGuest: async () => {},
});

export function GuestProvider({ children }) {
  const location = useLocation();
  const [guestParam, setGuestParam] = useState(() => {
    if (typeof window === 'undefined') return '';
    const sp = new URLSearchParams(window.location.search);
    return (sp.get('guest') || '').trim();
  });
  const [guest, setGuest] = useState(null);
  const [isLoadingGuest, setIsLoadingGuest] = useState(false);

  // Sync guestParam whenever URL ?guest= parameter is present
  useEffect(() => {
    if (location.pathname.startsWith('/admin')) return;
    const sp = new URLSearchParams(location.search);
    const paramVal = (sp.get('guest') || '').trim();
    if (paramVal) {
      setGuestParam(paramVal);
    } else if (location.pathname === '/' && !location.search) {
      setGuestParam('');
      setGuest(null);
    }
  }, [location.pathname, location.search]);

  const loadGuest = useCallback(async (identifier) => {
    if (!identifier) {
      setGuest(null);
      return;
    }
    setIsLoadingGuest(true);
    try {
      const res = await fetchPublicGuest(identifier);
      setGuest(res.guest || null);
    } catch {
      setGuest(null);
    } finally {
      setIsLoadingGuest(false);
    }
  }, []);

  useEffect(() => {
    loadGuest(guestParam);
  }, [guestParam, loadGuest]);

  const refreshGuest = useCallback(() => loadGuest(guestParam), [guestParam, loadGuest]);

  const guestSlug = guest ? formatGuestUrlSlug(guest) : formatGuestUrlSlug(guestParam);
  const guestCode = guest?.guestCode || guestParam;

  const value = useMemo(
    () => ({
      guestCode,
      guestSlug,
      guest,
      isLoadingGuest,
      refreshGuest,
    }),
    [guestCode, guestSlug, guest, isLoadingGuest, refreshGuest]
  );

  return <GuestContext.Provider value={value}>{children}</GuestContext.Provider>;
}

export function useGuest() {
  return useContext(GuestContext);
}
