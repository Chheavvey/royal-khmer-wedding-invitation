import { useEffect } from 'react';
import { motion } from 'framer-motion';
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

export function DetailsPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      style={{ minHeight: '100dvh', overflowX: 'hidden' }}
    >
      <DetailsNavbar />
      <main>
        <WelcomeSection />
        <CountdownSection />
        <CoupleSection />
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
