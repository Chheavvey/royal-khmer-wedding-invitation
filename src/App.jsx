import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { MusicProvider } from './context/MusicContext';
import { MusicPlayer } from './components/common/MusicPlayer';
import { CoverPage } from './pages/CoverPage';
import { DetailsPage } from './pages/DetailsPage';

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<CoverPage />} />
        <Route path="/invitation" element={<DetailsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export function App() {
  return (
    <MusicProvider>
      <BrowserRouter>
        <AnimatedRoutes />
        <MusicPlayer />
      </BrowserRouter>
    </MusicProvider>
  );
}

export default App;
