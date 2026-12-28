const ADMIN_TOKEN_KEY = 'royal_wedding_cms_auth_token';

export function getAdminToken() {
  try {
    return sessionStorage.getItem(ADMIN_TOKEN_KEY) || localStorage.getItem(ADMIN_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAdminToken(token, remember = true) {
  try {
    if (!token) {
      sessionStorage.removeItem(ADMIN_TOKEN_KEY);
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      return;
    }
    sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    if (remember) {
      localStorage.setItem(ADMIN_TOKEN_KEY, token);
    }
  } catch {
    // Ignore storage restriction errors
  }
}

async function requestJson(url, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (options.auth) {
    const token = getAdminToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || `Request failed (${response.status})`);
    error.status = response.status;
    error.payload = data;
    throw error;
  }
  return data;
}

// Public Invitation & RSVP API
const guestLookups = new Map();

export function fetchPublicGuest(guestCode) {
  // Share only concurrent requests, never an old RSVP response.
  if (!guestLookups.has(guestCode)) {
    const request = requestJson(`/api/public/guests/${encodeURIComponent(guestCode)}`, { priority: 'high' })
      .finally(() => guestLookups.delete(guestCode));
    guestLookups.set(guestCode, request);
  }
  return guestLookups.get(guestCode);
}

export function fetchPublicWishes() {
  return requestJson('/api/public/wishes');
}

// Chromium can hide the real Android model/version in the user agent.
// A denied or slow request must still allow the visit to be recorded.
async function readAndroidHints() {
  let timer;
  try {
    const data = navigator.userAgentData;
    if (data?.platform !== 'Android' || !data.getHighEntropyValues) return;
    const result = await Promise.race([
      data.getHighEntropyValues(['model', 'platformVersion']),
      new Promise((resolve) => { timer = setTimeout(resolve, 150); }),
    ]);
    if (result) return { model: result.model, platformVersion: result.platformVersion };
  } catch {
    // The server can still use the regular user agent.
  } finally {
    clearTimeout(timer);
  }
}

let deviceHints;

export async function recordInvitationActivity(token, type) {
  // A new key per action makes a retry safe without identifying a device across visits.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const eventKey = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  const tablet = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  deviceHints ??= readAndroidHints();
  const hints = await deviceHints;
  const send = () => requestJson(`/api/public/guests/${encodeURIComponent(token)}/activity`, {
    method: 'POST',
    body: JSON.stringify({ type, eventKey, tablet, hints }),
    keepalive: true,
  });
  try {
    await send();
  } catch (error) {
    if (!error.status || error.status >= 500) await send();
  }
}

export function submitPublicRsvp(payload) {
  return requestJson('/api/public/rsvp', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// Admin Auth API
export function loginAdmin(password) {
  return requestJson('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
}

export function fetchAdminSession() {
  return requestJson('/api/auth/me', { auth: true });
}

// Admin Dashboard & Groups API
export function fetchAdminDashboard() {
  return requestJson('/api/admin/dashboard', { auth: true });
}

export function fetchInvitationActivity() {
  return requestJson('/api/admin/activity', { auth: true });
}

export function fetchInvitationHistory(guestId, type, before) {
  const params = new URLSearchParams({ type });
  if (before) params.set('before', before);
  return requestJson(`/api/admin/activity/${guestId}?${params}`, { auth: true });
}

export function fetchGuestGroups() {
  return requestJson('/api/admin/groups', { auth: true });
}

// Admin Guests CRUD & Import API
export function fetchAdminGuests(filters = {}) {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.invitationStatus && filters.invitationStatus !== 'all') {
    params.set('invitationStatus', filters.invitationStatus);
  }
  if (filters.groupSlug && filters.groupSlug !== 'all') {
    params.set('groupSlug', filters.groupSlug);
  }
  if (filters.attendanceStatus && filters.attendanceStatus !== 'all') {
    params.set('attendanceStatus', filters.attendanceStatus);
  }
  const qs = params.toString();
  return requestJson(`/api/admin/guests${qs ? `?${qs}` : ''}`, { auth: true });
}

export function createAdminGuest(payload) {
  return requestJson('/api/admin/guests', {
    method: 'POST',
    auth: true,
    body: JSON.stringify(payload),
  });
}

export function updateAdminGuest(id, payload) {
  return requestJson(`/api/admin/guests/${id}`, {
    method: 'PUT',
    auth: true,
    body: JSON.stringify(payload),
  });
}

export function updateGuestInvitationStatus(id, invitationStatus) {
  return requestJson(`/api/admin/guests/${id}/invitation-status`, {
    method: 'PATCH',
    auth: true,
    body: JSON.stringify({ invitationStatus }),
  });
}

export function deleteAdminGuest(id) {
  return requestJson(`/api/admin/guests/${id}`, {
    method: 'DELETE',
    auth: true,
  });
}

export function importAdminGuests(payload) {
  return requestJson('/api/admin/guests/import', {
    method: 'POST',
    auth: true,
    body: JSON.stringify(payload),
  });
}

// Admin RSVP API
export function fetchAdminRsvps(filters = {}) {
  const params = new URLSearchParams();
  if (filters.attendance && filters.attendance !== 'all') {
    params.set('attendance', filters.attendance);
  }
  if (filters.search) params.set('search', filters.search);
  const qs = params.toString();
  return requestJson(`/api/admin/rsvps${qs ? `?${qs}` : ''}`, { auth: true });
}

export function deleteAdminRsvp(id) {
  return requestJson(`/api/admin/rsvps/${id}`, {
    method: 'DELETE',
    auth: true,
  });
}

// Admin Check-in API
export function fetchAdminCheckins() {
  return requestJson('/api/admin/checkins', { auth: true });
}

export function lookupCheckinGuest(queryText) {
  const params = new URLSearchParams({ q: queryText });
  return requestJson(`/api/admin/checkins/lookup?${params.toString()}`, { auth: true });
}

export function confirmAdminCheckin(payload) {
  return requestJson('/api/admin/checkins', {
    method: 'POST',
    auth: true,
    body: JSON.stringify(payload),
  });
}

export function undoAdminCheckin(guestId) {
  return requestJson(`/api/admin/checkins/${guestId}`, {
    method: 'DELETE',
    auth: true,
  });
}
