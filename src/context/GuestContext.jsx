import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { fetchPublicGuest } from '../services/apiClient';
import { formatGuestName } from '../utils/guestName';
import { formatGuestUrlSlug } from '../utils/qrUtils';
import { useInvitationActivity } from './useInvitationActivity';

const GuestContext = createContext({
  guestCode: '',
  guestSlug: '',
  guestName: '',
  guest: null,
  isLoadingGuest: false,
  refreshGuest: async () => {},
  recordOpen: () => {},
});

function extractGuestIdentifierFromLocation(pathname, search) {
  if (pathname.startsWith('/admin')) return '';
  const sp = new URLSearchParams(search || '');
  const queryGuest = (sp.get('guest') || '').trim();
  if (queryGuest) return queryGuest;

  const cleanPath = String(pathname || '').replace(/^\/+|\/+$/g, '');
  if (!cleanPath || cleanPath === 'invitation' || cleanPath.includes('/')) return '';
  try {
    return decodeURIComponent(cleanPath).trim();
  } catch {
    return '';
  }
}

// Only reuse the last display name in this tab. RSVP and check-in data always come from the API.
const NAME_KEY = 'invitation:lastGuestName';
const NAME_TTL = 10 * 60 * 1000;

function readGuestName(identifier) {
  if (!identifier) return '';
  try {
    const saved = JSON.parse(sessionStorage.getItem(NAME_KEY));
    if (saved?.identifier === identifier && saved.expires > Date.now() && typeof saved.name === 'string') {
      return saved.name;
    }
  } catch {
    // Some in-app browsers disable session storage.
  }
  return '';
}

export function GuestProvider({ children }) {
  const { pathname, search } = useLocation();
  const guestParam = extractGuestIdentifierFromLocation(pathname, search);
  const cachedName = useMemo(() => readGuestName(guestParam), [guestParam]);
  const [result, setResult] = useState(null);
  const pending = useRef(null);

  const refreshGuest = useCallback(async () => {
    if (!guestParam) {
      setResult(null);
      return;
    }
    const request = fetchPublicGuest(guestParam);
    pending.current = request;
    let guest = null;
    try {
      guest = (await request).guest || null;
    } catch {
      // Fall back to the generic invitation when the guest cannot be resolved.
    }
    if (pending.current !== request) return;
    pending.current = null;
    setResult({ identifier: guestParam, guest });
    try {
      if (guest?.fullName) {
        sessionStorage.setItem(NAME_KEY, JSON.stringify({
          identifier: guestParam, name: guest.fullName, expires: Date.now() + NAME_TTL,
        }));
      } else {
        sessionStorage.removeItem(NAME_KEY);
      }
    } catch {
      // Storage is optional.
    }
  }, [guestParam]);

  useEffect(() => {
    refreshGuest();
    return () => { pending.current = null; };
  }, [refreshGuest]);

  const isLoadingGuest = !!guestParam && result?.identifier !== guestParam;
  const guest = result?.identifier === guestParam ? result.guest : null;
  const guestName = formatGuestName(guest?.fullName || (isLoadingGuest ? cachedName : ''));
  const linkSlug = formatGuestUrlSlug(guestParam);
  const guestSlug = guest ? formatGuestUrlSlug(guest) : linkSlug;
  const guestCode = guest?.guestCode || guestParam;
  const recordOpen = useInvitationActivity(linkSlug, guest?.guestCode ? guestSlug : '');

  const value = useMemo(
    () => ({
      guestCode,
      guestSlug,
      guestName,
      guest,
      isLoadingGuest,
      refreshGuest,
      recordOpen,
    }),
    [guestCode, guestSlug, guestName, guest, isLoadingGuest, refreshGuest, recordOpen]
  );

  return <GuestContext.Provider value={value}>{children}</GuestContext.Provider>;
}

export function useGuest() {
  return useContext(GuestContext);
}
