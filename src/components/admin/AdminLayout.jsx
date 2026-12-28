import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Database,
  ExternalLink,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  MessageSquareHeart,
  QrCode,
  Users,
  X,
} from 'lucide-react';
import { weddingConfig } from '../../config/weddingConfig';
import { fetchAdminSession, getAdminToken, setAdminToken } from '../../services/apiClient';
import '../../styles/cms.css';

const navItems = [
  { to: '/admin', end: true, labelKm: 'ផ្ទាំងគ្រប់គ្រងទូទៅ', icon: LayoutDashboard },
  { to: '/admin/guests', end: false, labelKm: 'គ្រប់គ្រងភ្ញៀវកិត្តិយស', icon: Users },
  { to: '/admin/activity', end: false, labelKm: 'សកម្មភាពលើធៀប', icon: Activity },
  { to: '/admin/rsvps', end: false, labelKm: 'ការឆ្លើយតប RSVP', icon: MessageSquareHeart },
  { to: '/admin/checkin', end: false, labelKm: 'ស្កេនវត្តមាន (Check-in)', icon: QrCode },
];

export function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [dbInfo, setDbInfo] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      navigate('/admin/login', { replace: true });
      return;
    }

    let active = true;
    fetchAdminSession()
      .then((res) => {
        if (!active) return;
        setDbInfo(res.db || null);
        setCheckingAuth(false);
      })
      .catch(() => {
        if (!active) return;
        setAdminToken('');
        navigate('/admin/login', { replace: true });
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  const handleLogout = () => {
    setAdminToken('');
    navigate('/admin/login', { replace: true });
  };

  if (checkingAuth) {
    return (
      <div
        className="cms-shell"
        style={{ alignItems: 'center', justifyContent: 'center', gap: '0.65rem' }}
      >
        <Loader2 size={22} color="#D4AF37" className="animate-spin-slow" />
        <span className="kh-serif" style={{ color: 'var(--gold-light)' }}>
          កំពុងផ្ទុកប្រព័ន្ធគ្រប់គ្រង...
        </span>
      </div>
    );
  }

  return (
    <div className="cms-shell">
      {drawerOpen && (
        <div
          className="cms-drawer-backdrop"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`cms-sidebar ${drawerOpen ? 'cms-sidebar--open' : ''}`}>
        <div className="cms-sidebar__brand">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="cms-sidebar__monogram">{weddingConfig.meta.monogramKm}</span>
            {drawerOpen && (
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="cms-icon-btn"
                aria-label="បិទម៉ឺនុយ"
              >
                <X size={17} />
              </button>
            )}
          </div>
          <div className="cms-sidebar__title">ប្រព័ន្ធគ្រប់គ្រងមង្គលការ</div>
          <div className="cms-sidebar__subtitle">
            {weddingConfig.couple.groom.shortNameKm} &amp; {weddingConfig.couple.bride.shortNameKm}
          </div>
        </div>

        <nav className="cms-nav" aria-label="ម៉ឺនុយអ្នកគ្រប់គ្រង">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `cms-nav__link ${isActive ? 'cms-nav__link--active' : ''}`
                }
              >
                <Icon size={18} />
                <span>{item.labelKm}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="cms-sidebar__footer">
          {dbInfo && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.5rem 0.75rem',
                borderRadius: '10px',
                background: 'rgba(168, 197, 53, 0.1)',
                border: '1px solid rgba(168, 197, 53, 0.28)',
                fontSize: '0.73rem',
                color: '#CFE088',
              }}
            >
              <Database size={14} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {dbInfo.labelKm}
              </span>
            </div>
          )}

          <Link
            to="/invitation"
            target="_blank"
            rel="noopener noreferrer"
            className="cms-btn cms-btn--outline"
            style={{ width: '100%', justifyContent: 'center' }}
          >
            <ExternalLink size={15} />
            <span>បើកមើលធៀបការសាធារណៈ</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="cms-btn cms-btn--danger"
            style={{ width: '100%', justifyContent: 'center' }}
          >
            <LogOut size={15} />
            <span>ចាកចេញពីប្រព័ន្ធ</span>
          </button>
        </div>
      </aside>

      <div className="cms-main-wrap">
        <header className="cms-topbar">
          <div className="cms-topbar__left">
            <button
              type="button"
              className="cms-mobile-toggle"
              onClick={() => setDrawerOpen(true)}
              aria-label="បើកម៉ឺនុយ"
            >
              <Menu size={20} />
            </button>
            <div>
              <div className="kh-serif" style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--gold-light)' }}>
                {weddingConfig.meta.titleKm} — ផ្នែកគ្រប់គ្រងភ្ញៀវ
              </div>
              <div style={{ fontSize: '0.78rem', color: 'rgba(245, 230, 184, 0.78)' }}>
                {weddingConfig.dateTime.displayDateKm} • {weddingConfig.venue.nameKm}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Link to="/admin/checkin" className="cms-btn cms-btn--gold">
              <QrCode size={16} />
              <span>ស្កេន QR ភ្ញៀវ</span>
            </Link>
          </div>
        </header>

        <main className="cms-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
