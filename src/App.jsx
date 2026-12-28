import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { GuestProvider } from './context/GuestContext';
import { MusicProvider } from './context/MusicContext';
import { MusicPlayer } from './components/common/MusicPlayer';
import { CoverPage } from './pages/CoverPage';
import { DetailsPage } from './pages/DetailsPage';

const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminLayout = lazy(() =>
  import('./components/admin/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const DashboardPage = lazy(() =>
  import('./pages/admin/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const GuestsPage = lazy(() =>
  import('./pages/admin/GuestsPage').then((m) => ({ default: m.GuestsPage }))
);
const InvitationActivityPage = lazy(() => import('./pages/admin/InvitationActivityPage'));
const RsvpManagementPage = lazy(() =>
  import('./pages/admin/RsvpManagementPage').then((m) => ({ default: m.RsvpManagementPage }))
);
const CheckinPage = lazy(() =>
  import('./pages/admin/CheckinPage').then((m) => ({ default: m.CheckinPage }))
);

function AppShell() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  if (isAdminRoute) {
    return (
      <Suspense
        fallback={
          <div
            style={{
              minHeight: '100dvh',
              display: 'grid',
              placeItems: 'center',
              background: '#161d06',
              color: '#F5E6B8',
            }}
          >
            កំពុងបើកប្រព័ន្ធគ្រប់គ្រង...
          </div>
        }
      >
        <Routes>
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="guests" element={<GuestsPage />} />
            <Route path="activity" element={<InvitationActivityPage />} />
            <Route path="rsvps" element={<RsvpManagementPage />} />
            <Route path="checkin" element={<CheckinPage />} />
          </Route>
          <Route path="/admin/*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<CoverPage />} />
          <Route path="/invitation" element={<DetailsPage />} />
          <Route path="/:guestToken" element={<CoverPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
      <MusicPlayer />
    </>
  );
}

export function App() {
  return (
    <MusicProvider>
      <BrowserRouter>
        <GuestProvider>
          <AppShell />
        </GuestProvider>
      </BrowserRouter>
    </MusicProvider>
  );
}

export default App;
