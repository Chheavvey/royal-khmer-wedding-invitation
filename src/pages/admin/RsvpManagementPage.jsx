import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  MessageSquareHeart,
  RefreshCw,
  Search,
  Trash2,
  UserX,
  Users,
} from 'lucide-react';
import { deleteAdminRsvp, fetchAdminRsvps } from '../../services/apiClient';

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

export function RsvpManagementPage() {
  const [rsvps, setRsvps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [attendance, setAttendance] = useState('all');
  const [search, setSearch] = useState('');

  const loadRsvps = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminRsvps({ attendance, search });
      setRsvps(res.rsvps || []);
    } catch {
      // Handled gracefully
    } finally {
      setLoading(false);
    }
  }, [attendance, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadRsvps();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadRsvps]);

  const handleDelete = async (id) => {
    try {
      await deleteAdminRsvp(id);
      setRsvps((prev) => prev.filter((r) => r.id !== id));
    } catch {
      // Ignore
    }
  };

  const attendingList = rsvps.filter((r) => r.attendance === 'attending');
  const decliningList = rsvps.filter((r) => r.attendance === 'not_attending');
  const totalConfirmedPeople = attendingList.reduce((sum, r) => sum + (r.attendeesCount || 0), 0);

  return (
    <div>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          marginBottom: '1.25rem',
        }}
      >
        <div>
          <h1 className="kh-display" style={{ fontSize: 'clamp(1.25rem, 2.8vw, 1.65rem)', color: 'var(--gold-light)' }}>
            ការឆ្លើយតប RSVP និងពាក្យជូនពរ
          </h1>
          <p style={{ fontSize: '0.86rem', color: '#CFE088' }}>
            រាល់ការឆ្លើយតបពីភ្ញៀវកិត្តិយសលើធៀបឌីជីថល ត្រូវបានរក្សាទុកចូលទីនេះដោយស្វ័យប្រវត្តិ
          </p>
        </div>

        <button type="button" onClick={loadRsvps} className="cms-btn cms-btn--outline">
          <RefreshCw size={15} />
          <span>ធ្វើបច្ចុប្បន្នភាព</span>
        </button>
      </div>

      {/* Summary KPI Mini Row */}
      <div className="cms-kpi-grid" style={{ marginBottom: '1.2rem' }}>
        <div className="cms-kpi-card">
          <div>
            <div className="cms-kpi-card__label">ការឆ្លើយតបសរុប</div>
            <div className="cms-kpi-card__value">{rsvps.length}</div>
            <div className="cms-kpi-card__sub">សារឆ្លើយតបពីភ្ញៀវ</div>
          </div>
          <div className="cms-kpi-card__icon">
            <MessageSquareHeart size={20} />
          </div>
        </div>

        <div className="cms-kpi-card">
          <div>
            <div className="cms-kpi-card__label">បញ្ជាក់ចូលរួម (Attending)</div>
            <div className="cms-kpi-card__value">{attendingList.length}</div>
            <div className="cms-kpi-card__sub">ស្មើនឹងភ្ញៀវចូលរួម {totalConfirmedPeople} នាក់</div>
          </div>
          <div className="cms-kpi-card__icon">
            <CheckCircle2 size={20} />
          </div>
        </div>

        <div className="cms-kpi-card">
          <div>
            <div className="cms-kpi-card__label">មិនអាចចូលរួម (Not Attending)</div>
            <div className="cms-kpi-card__value">{decliningList.length}</div>
            <div className="cms-kpi-card__sub">បានផ្ញើពាក្យជូនពរ</div>
          </div>
          <div className="cms-kpi-card__icon">
            <UserX size={20} />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="cms-card" style={{ marginBottom: '1.2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.8rem' }}>
          <div style={{ position: 'relative' }}>
            <Search
              size={16}
              color="#D4AF37"
              style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ស្វែងរកតាមឈ្មោះ លេខកូដ ឬពាក្យជូនពរ..."
              className="cms-input"
              style={{ paddingLeft: '2.35rem' }}
            />
          </div>

          <select
            value={attendance}
            onChange={(e) => setAttendance(e.target.value)}
            className="cms-select"
          >
            <option value="all">ការចូលរួម៖ ទាំងអស់</option>
            <option value="attending">ចូលរួម (Attending)</option>
            <option value="not_attending">មិនអាចចូលរួម (Not Attending)</option>
          </select>
        </div>
      </div>

      {/* RSVP Table */}
      <div className="cms-card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '3rem 1rem', textAlign: 'center' }}>
            <Loader2 size={24} color="#D4AF37" className="animate-spin-slow" style={{ margin: '0 auto 0.6rem' }} />
            <p style={{ color: 'var(--gold-light)' }}>កំពុងផ្ទុកទិន្នន័យ RSVP...</p>
          </div>
        ) : rsvps.length === 0 ? (
          <div style={{ padding: '3rem 1rem', textAlign: 'center', color: 'rgba(247, 250, 238, 0.7)' }}>
            មិនទាន់មានទិន្នន័យឆ្លើយតបនៅឡើយទេ។
          </div>
        ) : (
          <div className="cms-table-wrap" style={{ border: 'none', borderRadius: 0 }}>
            <table className="cms-table">
              <thead>
                <tr>
                  <th>ឈ្មោះភ្ញៀវឆ្លើយតប</th>
                  <th>លេខកូដធៀប</th>
                  <th>ក្រុមភ្ញៀវ</th>
                  <th>ការចូលរួម</th>
                  <th>ចំនួនអ្នកចូលរួម</th>
                  <th>ពាក្យជូនពរ / សារបន្ថែម</th>
                  <th>កាលបរិច្ឆេទឆ្លើយតប</th>
                  <th style={{ textAlign: 'right' }}>លុប</th>
                </tr>
              </thead>
              <tbody>
                {rsvps.map((r) => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600, color: '#FFFDF9' }}>{r.respondentName}</td>
                    <td>
                      {r.guestCode ? (
                        <code style={{ color: '#CFE088', fontWeight: 700 }}>{r.guestCode}</code>
                      ) : (
                        <span style={{ opacity: 0.55 }}>—</span>
                      )}
                    </td>
                    <td>{r.groupNameKm}</td>
                    <td>
                      <span
                        className={`cms-badge ${
                          r.attendance === 'attending' ? 'cms-badge--attending' : 'cms-badge--declined'
                        }`}
                      >
                        {r.attendance === 'attending' ? 'ចូលរួម' : 'មិនអាចចូលរួម'}
                      </span>
                    </td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Users size={14} color="#D4AF37" />
                        <strong>{r.attendeesCount}</strong> នាក់
                      </span>
                    </td>
                    <td style={{ maxWidth: '320px', color: 'rgba(245, 230, 184, 0.92)' }}>
                      {r.message ? `«${r.message}»` : '—'}
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'rgba(247, 250, 238, 0.75)' }}>
                      {formatDateTimeKm(r.submittedAt)}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => handleDelete(r.id)}
                        className="cms-icon-btn"
                        style={{ color: '#FCA5A5', borderColor: 'rgba(248, 113, 113, 0.35)' }}
                        title="លុបការឆ្លើយតប"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
