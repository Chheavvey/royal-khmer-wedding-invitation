/**
 * Utilities for Google Calendar deep-links and downloadable .ics invitations.
 */

function toCalendarUtcStamp(isoDate) {
  const date = new Date(isoDate);
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function escapeIcsText(text = '') {
  return String(text)
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export function buildGoogleCalendarUrl(config) {
  const { couple, dateTime, venue, messages } = config;
  const start = toCalendarUtcStamp(dateTime.iso);
  const end = toCalendarUtcStamp(dateTime.endIso);
  const title = `សិរីមង្គលអាពាហ៍ពិពាហ៍ | ${couple.groom.nameKm} និង ${couple.bride.nameKm}`;
  const details = `${messages.welcomeBodyKm}\n\n${dateTime.displayDateKm} (${dateTime.displayTimeKm})`;
  const location = `${venue.nameKm}, ${venue.addressKm}`;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${start}/${end}`,
    details,
    location,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function downloadWeddingIcs(config) {
  const { couple, dateTime, venue, messages, meta } = config;
  const start = toCalendarUtcStamp(dateTime.iso);
  const end = toCalendarUtcStamp(dateTime.endIso);
  const nowStamp = toCalendarUtcStamp(new Date().toISOString());
  const cleanId = meta.hashtag.replace(/[^a-zA-Z0-9]/g, '') || '2027';
  const uid = `wedding-${cleanId}@royal-khmer-invitation`;

  const title = `សិរីមង្គលអាពាហ៍ពិពាហ៍ | ${couple.groom.nameKm} និង ${couple.bride.nameKm}`;
  const description = `${couple.groom.nameKm} និង ${couple.bride.nameKm}\n${messages.welcomeBodyKm}\nផែនទី: ${venue.googleMapsDirectionsUrl}`;
  const location = `${venue.nameKm}, ${venue.addressKm}`;

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Royal Khmer Wedding//Digital Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeIcsText(title)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `URL:${escapeIcsText(venue.googleMapsPlaceUrl)}`,
    'STATUS:CONFIRMED',
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    'DESCRIPTION:Reminder: Royal Khmer Wedding Tomorrow',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([icsLines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${couple.groom.shortNameEn}-${couple.bride.shortNameEn}-Wedding.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
