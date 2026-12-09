import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { weddingConfig } from '../config/weddingConfig';
import { DetailsNavbar } from '../components/details/DetailsNavbar';
import { WelcomeSection } from '../components/details/WelcomeSection';
import { CountdownSection } from '../components/details/CountdownSection';
import { CoupleSection } from '../components/details/CoupleSection';
import { ScheduleSection } from '../components/details/ScheduleSection';
import { VenueSection } from '../components/details/VenueSection';
import { GallerySection } from '../components/details/GallerySection';
import { DressCodeAndCalendarSection } from '../components/details/DressCodeAndCalendarSection';
import { RsvpSection } from '../components/details/RsvpSection';
import { FooterSection } from '../components/details/FooterSection';
import './DetailsPage.css';

export function DetailsPage() {
  const { images } = weddingConfig;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      style={{ minHeight: '100dvh', overflowX: 'clip' }}
    >
      <DetailsNavbar />
      <main>
        {/* Single Continuous Royal Pavilion Backdrop across Welcome, Couple & Countdown */}
        <div className="invitation-pavilion-group">
          <div className="invitation-pavilion-bg-track" aria-hidden="true">
            <div className="invitation-pavilion-bg-sticky">
              <img
                src={images.coverBackground}
                alt=""
                className="invitation-pavilion-bg-img"
              />
              <div className="invitation-pavilion-bg-scrim" />
            </div>
          </div>

          <div className="invitation-pavilion-content">
            <WelcomeSection />
            <CoupleSection />
            <CountdownSection />
          </div>
        </div>

        <ScheduleSection />
        <VenueSection />
        <GallerySection />
        <DressCodeAndCalendarSection />
        <RsvpSection />
      </main>
      <FooterSection />
    </motion.div>
  );
}
