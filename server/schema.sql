-- Royal Khmer Wedding Invitation & Guest Management CMS
-- PostgreSQL Relational Schema

CREATE TABLE IF NOT EXISTS guest_groups (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(40) UNIQUE NOT NULL,
  name_km VARCHAR(120) NOT NULL,
  name_en VARCHAR(120) NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS guests (
  id SERIAL PRIMARY KEY,
  guest_code VARCHAR(32) UNIQUE NOT NULL,
  full_name VARCHAR(200) NOT NULL,
  phone VARCHAR(50) NOT NULL DEFAULT '',
  group_id INTEGER NOT NULL REFERENCES guest_groups(id) ON DELETE RESTRICT,
  invited_count INTEGER NOT NULL DEFAULT 2 CHECK (invited_count >= 1 AND invited_count <= 30),
  invitation_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (invitation_status IN ('pending', 'sent')),
  attendance_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (attendance_status IN ('pending', 'attending', 'not_attending')),
  confirmed_count INTEGER NOT NULL DEFAULT 0 CHECK (confirmed_count >= 0 AND confirmed_count <= 30),
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rsvp_responses (
  id SERIAL PRIMARY KEY,
  guest_id INTEGER REFERENCES guests(id) ON DELETE SET NULL,
  respondent_name VARCHAR(200) NOT NULL,
  attendance VARCHAR(20) NOT NULL CHECK (attendance IN ('attending', 'not_attending')),
  attendees_count INTEGER NOT NULL DEFAULT 0 CHECK (attendees_count >= 0 AND attendees_count <= 30),
  message TEXT NOT NULL DEFAULT '',
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS guest_checkins (
  id SERIAL PRIMARY KEY,
  guest_id INTEGER UNIQUE NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
  checked_in_count INTEGER NOT NULL DEFAULT 1 CHECK (checked_in_count >= 1 AND checked_in_count <= 30),
  checked_in_by VARCHAR(100) NOT NULL DEFAULT 'អ្នកគ្រប់គ្រង',
  checked_in_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_guests_code ON guests(guest_code);
CREATE INDEX IF NOT EXISTS idx_guests_group_id ON guests(group_id);
CREATE INDEX IF NOT EXISTS idx_guests_inv_status ON guests(invitation_status);
CREATE INDEX IF NOT EXISTS idx_guests_att_status ON guests(attendance_status);
CREATE INDEX IF NOT EXISTS idx_rsvp_guest_id ON rsvp_responses(guest_id);
CREATE INDEX IF NOT EXISTS idx_rsvp_submitted_at ON rsvp_responses(submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_checkins_at ON guest_checkins(checked_in_at DESC);

CREATE TABLE IF NOT EXISTS invitation_events (
  id SERIAL PRIMARY KEY,
  event_key UUID NOT NULL UNIQUE,
  guest_id INTEGER NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
  event_type VARCHAR(8) NOT NULL CHECK (event_type IN ('visit', 'open')),
  device_type VARCHAR(10) NOT NULL CHECK (device_type IN ('phone', 'tablet', 'desktop', 'other')),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_invitation_events_guest_type
  ON invitation_events(guest_id, event_type, id DESC);

ALTER TABLE invitation_events
  ADD COLUMN IF NOT EXISTS device_model VARCHAR(64),
  ADD COLUMN IF NOT EXISTS device_os VARCHAR(32);
