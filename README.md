# Royal Khmer Wedding Invitation Website

A luxury, responsive digital Khmer Wedding Invitation built with React, Vite, React Router, Framer Motion, and custom Cambodian Kbach ornamental motifs.

## Project Folder Structure

```text
React_Wedding/
├── index.html
├── package.json
├── vite.config.js
├── public/
│   ├── audio/
│   │   └── wedding-melody.wav
│   └── images/
│       ├── couple-portrait.jpg
│       ├── cover-bg.jpg
│       ├── gallery-ceremony.jpg
│       ├── gallery-prewedding.jpg
│       ├── gallery-rings.jpg
│       └── venue-hall.jpg
└── src/
    ├── config/
    │   └── weddingConfig.js          # Centralized wedding data & settings
    ├── context/
    │   └── MusicContext.jsx          # Persistent audio / YouTube IFrame player
    ├── hooks/
    │   ├── useCountdown.js           # Real-time 1s countdown timer
    │   └── useInViewReveal.js        # Intersection Observer reveal hook
    ├── utils/
    │   └── calendarUtils.js          # Google Calendar URL & .ics export
    ├── styles/
    │   ├── tokens.css                # Royal Gold, Ivory & Deep Navy tokens
    │   ├── global.css                # Typography, buttons, textures
    │   └── animations.css            # Keyframe petals, shimmer, Ken Burns
    ├── components/
    │   ├── common/
    │   │   ├── FloatingPetals.jsx
    │   │   ├── KhmerOrnaments.jsx
    │   │   ├── LuxuryImage.jsx
    │   │   ├── MusicPlayer.jsx
    │   │   └── SectionReveal.jsx
    │   ├── cover/
    │   │   └── RoyalEnvelopeModal.jsx
    │   └── details/
    │       ├── CountdownSection.jsx
    │       ├── CoupleSection.jsx
    │       ├── DetailsNavbar.jsx
    │       ├── DressCodeAndCalendarSection.jsx
    │       ├── FooterSection.jsx
    │       ├── GallerySection.jsx
    │       ├── RsvpSection.jsx
    │       ├── ScheduleSection.jsx
    │       ├── VenueSection.jsx
    │       └── WelcomeSection.jsx
    ├── pages/
    │   ├── CoverPage.jsx
    │   ├── CoverPage.css
    │   └── DetailsPage.jsx
    ├── App.jsx
    └── main.jsx
```

## Customizing Wedding Details

Edit `src/config/weddingConfig.js` to update:
- Groom, Bride, and Parents' names (Khmer & English)
- Wedding date, time, and lunar calendar string (`dateTime.iso`)
- Venue name, address, and Google Maps links/coordinates
- Morning & evening wedding schedule items
- Photo gallery images (`public/images/...`)
- Background music (`mode: 'audio'` for local audio or `mode: 'youtube'` with `youtubeVideoId`)
- RSVP guest limit, deadline, and optional backend `apiEndpoint`

## Invitation activity

Sign in and open **សកម្មភាពលើធៀប** at `/admin/activity`. Select a metric, search by name or code, and open **ប្រវត្តិ** to see individual events in Cambodia time. Use **ធ្វើបច្ចុប្បន្នភាព** to refresh.

- **ចូលតាមតំណ** counts a new navigation to a personalized invitation when the guest resolves and the page becomes visible. Reloading, navigating back, requesting metadata and returning to the cover within the same document do not count as new visits.
- **បើកធៀប** counts presses of the envelope button. A direct visit to the details page only records a visit.

The admin preview buttons add `?preview=1` to exclude tests. Send guests the normal Share or QR link. A forwarded link attributes activity to the original invitation. These counts cannot establish the viewer's identity. Requests can be blocked or missed if the viewer leaves early.

Database initialization adds `invitation_events` and migrates existing rows in place. Each record holds the guest reference, action, server timestamp, approximate device category and a per-action retry key. New visits and opens also include the mobile model and OS version when the browser supplies them. Earlier entries keep their original device category. The table does not retain IP addresses or raw user agents. Deleting a guest removes their activity.

The latest device and history show browser-reported details, which may be incomplete or masked. Android can report a manufacturer code such as `Samsung SM-S918B`. iPhones commonly report only `iPhone` and an iOS version. The invitation requests Android model and platform version once per page when supported and records the event even if this request fails.

## Installation & Run Commands

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Create a production build
npm run build

# 4. Preview the production build locally
npm run preview
```
