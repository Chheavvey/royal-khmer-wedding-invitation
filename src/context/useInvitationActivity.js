import { useCallback, useEffect, useRef, useState } from 'react';
import { recordInvitationActivity } from '../services/apiClient';

// This hook stays mounted as the invitation switches between its cover and details.
export function useInvitationActivity(identifier, resolvedToken) {
  const [preview] = useState(() => new URLSearchParams(window.location.search).get('preview') === '1');
  const [entry] = useState(() => {
    const navigation = performance.getEntriesByType?.('navigation')[0];
    return navigation?.type === 'reload' || navigation?.type === 'back_forward' ? '' : identifier;
  });
  const visitPending = useRef(entry);
  const openPending = useRef('');

  const flush = useCallback(() => {
    if (preview || !resolvedToken || !identifier || document.visibilityState !== 'visible') return;
    const record = (type) => {
      // Tracking must never block opening the invitation or playing its music.
      recordInvitationActivity(resolvedToken, type).catch(() => {});
    };
    if (visitPending.current === identifier) {
      visitPending.current = '';
      record('visit');
    }
    if (openPending.current === identifier) {
      openPending.current = '';
      record('open');
    }
  }, [identifier, preview, resolvedToken]);

  useEffect(() => {
    if (preview || !resolvedToken) return;
    flush();
    document.addEventListener('visibilitychange', flush);
    return () => document.removeEventListener('visibilitychange', flush);
  }, [flush, preview, resolvedToken]);

  return useCallback(() => {
    // A quick tap can precede the first guest response on slow connections.
    openPending.current = identifier;
    flush();
  }, [identifier, flush]);
}
