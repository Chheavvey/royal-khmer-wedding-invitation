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
