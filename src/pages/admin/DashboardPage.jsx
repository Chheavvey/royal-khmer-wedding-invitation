import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  HeartHandshake,
  Loader2,
  MailCheck,
  QrCode,
  RefreshCw,
  Send,
  UserCheck,
  UserPlus,
  UserX,
  Users,
} from 'lucide-react';
import { fetchAdminDashboard } from '../../services/apiClient';

function formatDateTimeKm(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString('km-KH', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return new Date(iso).toLocaleString();
  }
}

export function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminDashboard();
      setData(res);
    } catch (err) {
      setError(err.message || 'មិនអាចទាញយកទិន្នន័យផ្ទាំងគ្រប់គ្រងបានទេ។');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading && !data) {
    return (
      <div className="cms-card" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
        <Loader2 size={26} color="#D4AF37" className="animate-spin-slow" style={{ margin: '0 auto 0.75rem' }} />
        <p className="kh-serif" style={{ color: 'var(--gold-light)' }}>កំពុងគណនាស្ថិតិភ្ញៀវកិត្តិយស...</p>
      </div>
    );
  }

  const s = data?.summary || {
    totalInvitations: 0,
    totalInvitedPeople: 0,
    totalExpectedAttendees: 0,
    invitationsSent: 0,
    pendingInvitations: 0,
    confirmedAttending: 0,
    confirmedAttendingPeople: 0,
    notAttending: 0,
    awaitingRsvp: 0,
    checkedInInvitations: 0,
    totalCheckedInGuests: 0,
  };

  const kpiCards = [
    {
      labelKm: 'ចំនួនធៀបអញ្ជើញសរុប',
      value: s.totalInvitations,
      subKm: `ស្មើនឹងភ្ញៀវអញ្ជើញសរុប ${s.totalInvitedPeople} នាក់`,
      icon: Users,
    },
    {
      labelKm: 'ចំនួនភ្ញៀវរំពឹងទុកសរុប',
      value: s.totalExpectedAttendees,
      subKm: 'គណនាតាមការឆ្លើយតប និងចំនួនធៀប',
      icon: HeartHandshake,
    },
    {
      labelKm: 'ធៀបបានផ្ញើរួច (Sent)',
      value: s.invitationsSent,
      subKm:
        s.totalInvitations > 0
          ? `${Math.round((s.invitationsSent / s.totalInvitations) * 100)}% នៃធៀបសរុប`
          : '០% នៃធៀបសរុប',
      icon: MailCheck,
    },
    {
      labelKm: 'ធៀបមិនទាន់ផ្ញើ (Pending)',
      value: s.pendingInvitations,
      subKm: 'រង់ចាំផ្ញើតំណភ្ជាប់អញ្ជើញ',
      icon: Clock,
    },
    {
      labelKm: 'បញ្ជាក់ចូលរួម (Attending)',
      value: s.confirmedAttending,
      subKm: `ភ្ញៀវបញ្ជាក់ចូលរួម ${s.confirmedAttendingPeople} នាក់`,
      icon: CheckCircle2,
    },
    {
      labelKm: 'មិនអាចចូលរួម (Not Attending)',
      value: s.notAttending,
      subKm: `មិនទាន់ឆ្លើយតប៖ ${s.awaitingRsvp} ធៀប`,
      icon: UserX,
    },
    {
      labelKm: 'ភ្ញៀវបាន Check-in សរុប',
      value: s.totalCheckedInGuests,
      subKm: `មកដល់រួចចំនួន ${s.checkedInInvitations} ធៀប`,
      icon: UserCheck,
    },
  ];

  const maxGroupCount = Math.max(
    1,
    ...(data?.groupBreakdown || []).map((g) => g.invitedPeople || 0)
  );

  const sentPct =
    s.totalInvitations > 0 ? Math.round((s.invitationsSent / s.totalInvitations) * 100) : 0;
  const rsvpPct =
    s.totalInvitations > 0
      ? Math.round(((s.confirmedAttending + s.notAttending) / s.totalInvitations) * 100)
      : 0;
  const checkinPct =
    s.totalExpectedAttendees > 0
      ? Math.min(100, Math.round((s.totalCheckedInGuests / s.totalExpectedAttendees) * 100))
      : 0;

  return (
    <div>
      {/* Page Header & Quick Actions */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          marginBottom: '1.35rem',
        }}
      >
        <div>
          <h1 className="kh-display" style={{ fontSize: 'clamp(1.25rem, 2.8vw, 1.65rem)', color: 'var(--gold-light)' }}>
            ផ្ទាំងគ្រប់គ្រងទូទៅ (Dashboard)
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'rgba(247, 250, 238, 0.8)' }}>
            ទិដ្ឋភាពរួមនៃបញ្ជីភ្ញៀវកិត្តិយស ការផ្ញើធៀបការ ការឆ្លើយតប RSVP និងវត្តមានថ្ងៃមង្គលការ
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
          <button type="button" onClick={loadDashboard} className="cms-btn cms-btn--outline">
            <RefreshCw size={15} />
            <span>ធ្វើបច្ចុប្បន្នភាព</span>
          </button>
          <Link to="/admin/guests" className="cms-btn cms-btn--gold">
            <UserPlus size={16} />
            <span>គ្រប់គ្រងបញ្ជីភ្ញៀវ</span>
          </Link>
        </div>
      </div>

      {error && (
        <div
          className="cms-card"
          style={{ borderColor: '#F87171', marginBottom: '1.2rem', color: '#FECACA' }}
        >
          {error}
        </div>
      )}

      {/* 7 KPI Cards */}
      <div className="cms-kpi-grid">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.labelKm} className="cms-kpi-card">
              <div>
                <div className="cms-kpi-card__label">{card.labelKm}</div>
                <div className="cms-kpi-card__value">{card.value}</div>
                <div className="cms-kpi-card__sub">{card.subKm}</div>
              </div>
              <div className="cms-kpi-card__icon">
                <Icon size={20} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row: Group Breakdown + Progress Gauges */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '1.25rem',
          marginBottom: '1.35rem',
        }}
      >
        {/* Group Breakdown Bar Chart */}
        <section className="cms-card">
          <h2 className="kh-serif" style={{ fontSize: '1.08rem', color: 'var(--gold-light)', fontWeight: 700, marginBottom: '1rem' }}>
            ចំនួនភ្ញៀវបែងចែកតាមក្រុម
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            {(data?.groupBreakdown || []).map((g) => {
              const widthPct = Math.max(6, Math.round((g.invitedPeople / maxGroupCount) * 100));
              return (
                <div key={g.slug}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.86rem',
                      marginBottom: '0.3rem',
                    }}
                  >
                    <span style={{ fontWeight: 600, color: '#FFFDF9' }}>{g.nameKm}</span>
                    <span style={{ color: '#CFE088' }}>
                      {g.invitationsCount} ធៀប • {g.invitedPeople} នាក់
                    </span>
                  </div>
                  <div
                    style={{
                      height: '10px',
                      borderRadius: '999px',
                      background: 'rgba(20, 26, 6, 0.75)',
                      border: '1px solid rgba(212, 175, 55, 0.22)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${g.invitedPeople === 0 ? 0 : widthPct}%`,
                        height: '100%',
                        borderRadius: '999px',
                        background: 'linear-gradient(90deg, #A8C535 0%, #D4AF37 60%, #F5E6B8 100%)',
                        transition: 'width 0.45s ease',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Progress Rings Overview */}
        <section className="cms-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h2 className="kh-serif" style={{ fontSize: '1.08rem', color: 'var(--gold-light)', fontWeight: 700, marginBottom: '1rem' }}>
              វឌ្ឍនភាពនៃការអញ្ជើញ និងវត្តមានភ្ញៀវ
            </h2>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: '0.75rem',
                textAlign: 'center',
                marginTop: '0.5rem',
              }}
            >
              {[
                { label: 'បានផ្ញើធៀប', pct: sentPct, color: '#A8C535' },
                { label: 'បានឆ្លើយតប RSVP', pct: rsvpPct, color: '#D4AF37' },
                { label: 'វត្តមាន Check-in', pct: checkinPct, color: '#34D399' },
              ].map((ring) => {
                const r = 36;
                const c = 2 * Math.PI * r;
                const offset = c - (ring.pct / 100) * c;
                return (
                  <div
                    key={ring.label}
                    style={{
                      padding: '0.85rem 0.4rem',
                      borderRadius: '16px',
                      background: 'rgba(20, 26, 6, 0.55)',
                      border: '1px solid rgba(212, 175, 55, 0.22)',
                    }}
                  >
                    <svg width="92" height="92" viewBox="0 0 92 92" style={{ margin: '0 auto' }}>
                      <circle
                        cx="46"
                        cy="46"
                        r={r}
                        fill="none"
                        stroke="rgba(255, 255, 255, 0.1)"
                        strokeWidth="8"
                      />
                      <circle
                        cx="46"
                        cy="46"
                        r={r}
                        fill="none"
                        stroke={ring.color}
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={c}
                        strokeDashoffset={offset}
                        transform="rotate(-90 46 46)"
                      />
                      <text
                        x="46"
                        y="51"
                        textAnchor="middle"
                        fill="#FFFDF9"
                        fontSize="16"
                        fontWeight="700"
                      >
                        {ring.pct}%
                      </text>
                    </svg>
                    <div style={{ fontSize: '0.8rem', color: 'var(--gold-light)', marginTop: '0.45rem', fontWeight: 600 }}>
                      {ring.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div
            style={{
              marginTop: '1.25rem',
              padding: '0.9rem 1rem',
              borderRadius: '14px',
              background: 'rgba(168, 197, 53, 0.1)',
              border: '1px solid rgba(212, 175, 55, 0.32)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              flexWrap: 'wrap',
            }}
          >
            <span style={{ fontSize: '0.85rem', color: 'rgba(247, 250, 238, 0.9)' }}>
              ត្រៀមសម្រាប់ថ្ងៃមង្គលការ៖ ស្កេនកូដ QR ភ្ញៀវដោយផ្ទាល់តាមកាមេរ៉ាទូរស័ព្ទ
            </span>
            <Link to="/admin/checkin" className="cms-btn cms-btn--outline" style={{ padding: '0.45rem 0.9rem', minHeight: '34px', fontSize: '0.8rem' }}>
              <QrCode size={14} />
              <span>បើកម៉ាស៊ីនស្កេន</span>
            </Link>
          </div>
        </section>
      </div>

      {/* Recent RSVPs & Recent Check-ins */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '1.25rem',
        }}
      >
        <section className="cms-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.95rem' }}>
            <h2 className="kh-serif" style={{ fontSize: '1.05rem', color: 'var(--gold-light)', fontWeight: 700 }}>
              ការឆ្លើយតប RSVP ថ្មីៗ
            </h2>
            <Link to="/admin/rsvps" style={{ fontSize: '0.82rem', color: '#CFE088' }}>
              មើលទាំងអស់ →
            </Link>
          </div>

          {(data?.recentRsvps || []).length === 0 ? (
            <p style={{ fontSize: '0.88rem', color: 'rgba(247, 250, 238, 0.65)' }}>មិនទាន់មានការឆ្លើយតបនៅឡើយទេ។</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {data.recentRsvps.map((r) => (
                <div
                  key={r.id}
                  style={{
                    padding: '0.78rem 0.95rem',
                    borderRadius: '14px',
                    background: 'rgba(20, 26, 6, 0.56)',
                    border: '1px solid rgba(212, 175, 55, 0.2)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', alignItems: 'center' }}>
                    <strong style={{ fontSize: '0.9rem', color: '#FFFDF9' }}>{r.name}</strong>
                    <span
                      className={`cms-badge ${
                        r.attendance === 'attending' ? 'cms-badge--attending' : 'cms-badge--declined'
                      }`}
                    >
                      {r.attendance === 'attending'
                        ? `ចូលរួម (${r.attendeesCount} នាក់)`
                        : 'មិនអាចចូលរួម'}
                    </span>
                  </div>
                  {r.message && (
                    <p style={{ fontSize: '0.82rem', color: 'rgba(245, 230, 184, 0.85)', marginTop: '0.3rem' }}>
                      «{r.message}»
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="cms-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.95rem' }}>
            <h2 className="kh-serif" style={{ fontSize: '1.05rem', color: 'var(--gold-light)', fontWeight: 700 }}>
              វត្តមានភ្ញៀវ Check-in ថ្មីៗ
            </h2>
            <Link to="/admin/checkin" style={{ fontSize: '0.82rem', color: '#CFE088' }}>
              ទៅកាន់ Check-in →
            </Link>
          </div>

          {(data?.recentCheckins || []).length === 0 ? (
            <div style={{ padding: '1.25rem 0', textAlign: 'center', color: 'rgba(247, 250, 238, 0.65)', fontSize: '0.88rem' }}>
              <Send size={22} color="#D4AF37" style={{ margin: '0 auto 0.5rem', opacity: 0.7 }} />
              <p>មិនទាន់មានភ្ញៀវ Check-in នៅឡើយទេ។</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {data.recentCheckins.map((c) => (
                <div
                  key={c.id}
                  style={{
                    padding: '0.78rem 0.95rem',
                    borderRadius: '14px',
                    background: 'rgba(20, 26, 6, 0.56)',
                    border: '1px solid rgba(52, 211, 153, 0.28)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                  }}
                >
                  <div>
                    <strong style={{ fontSize: '0.9rem', color: '#FFFDF9' }}>{c.fullName}</strong>
                    <div style={{ fontSize: '0.76rem', color: '#CFE088' }}>
                      {c.guestCode} • {c.groupNameKm} • {formatDateTimeKm(c.checkedInAt)}
                    </div>
                  </div>
                  <span className="cms-badge cms-badge--attending">{c.checkedInCount} នាក់</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
