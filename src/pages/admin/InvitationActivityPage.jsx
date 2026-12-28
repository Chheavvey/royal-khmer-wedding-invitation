import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2, ChevronDown, History, MailOpen, Monitor, MousePointerClick,
  RefreshCw, Search, Smartphone, Tablet, X,
} from 'lucide-react';
import { fetchInvitationActivity, fetchInvitationHistory } from '../../services/apiClient';
import './InvitationActivityPage.css';

const actions = {
  visit: { label: 'ចូលតាមតំណ', icon: MousePointerClick },
  open: { label: 'បើកធៀប', icon: MailOpen },
};
const devices = {
  phone: ['ទូរសព្ទ', Smartphone],
  tablet: ['ថេប្លេត', Tablet],
  desktop: ['កុំព្យូទ័រ', Monitor],
};
const localTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Phnom_Penh', dateStyle: 'short', timeStyle: 'medium', hour12: false,
});

function Device({ activity }) {
  const { device: type, model, os } = activity;
  if (!type) return '—';
  if (!devices[type]) return 'មិនស្គាល់';
  const [label, Icon] = devices[type];
  return (
    <span className="activity-device">
      <Icon size={16} aria-hidden="true" />
      <span>{model || label}{os && <small>{os}</small>}</span>
    </span>
  );
}

function ActivityTime({ value }) {
  if (!value) return '—';
  return <time dateTime={value}>{localTime.format(new Date(value))}</time>;
}

function GuestHistory({ guest, type, onClose }) {
  const dialog = useRef(null);
  const [events, setEvents] = useState([]);
  const [next, setNext] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  async function load(before) {
    setLoading(true);
    setFailed(false);
    try {
      const result = await fetchInvitationHistory(guest.id, type, before);
      setEvents((prev) => before ? [...prev, ...result.events] : result.events);
      setNext(result.next);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    load();
    return () => element.close();
  }, []);

  return (
    <dialog ref={dialog} className="cms-modal activity-history" aria-labelledby="history-title"
      onCancel={onClose} onClick={(e) => { if (e.target === dialog.current) onClose(); }}>
      <div>
        <div className="activity-heading">
          <h2 className="kh-display" id="history-title">{guest.fullName}</h2>
          <button type="button" className="cms-icon-btn" aria-label="បិទ" onClick={onClose}><X size={18} /></button>
        </div>
        <p>{guest.guestCode} · {actions[type].label} {guest[type].count} ដង</p>
        <ul>
          {events.map((event) => (
            <li key={event.id}>
              <Device activity={event} />
              <ActivityTime value={event.recordedAt} />
            </li>
          ))}
        </ul>
        {loading && <p role="status">កំពុងទាញយកប្រវត្តិ...</p>}
        {failed && <p role="alert">មិនអាចទាញយកប្រវត្តិបានទេ។</p>}
        {!loading && (next || failed) && (
          <button type="button" className="cms-btn cms-btn--outline" onClick={() => load(next)}>
            <ChevronDown size={16} />{failed ? 'ព្យាយាមម្ដងទៀត' : 'មើលបន្ថែម'}
          </button>
        )}
        <small>ម៉ោងនៅកម្ពុជា (UTC+7)</small>
      </div>
    </dialog>
  );
}

export default function InvitationActivityPage() {
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [type, setType] = useState('visit');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [history, setHistory] = useState(null);

  async function refresh() {
    setLoading(true);
    setFailed(false);
    try {
      const result = await fetchInvitationActivity();
      setGuests(result.guests);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { refresh(); }, []);

  const term = search.trim().toLowerCase();
  const rows = guests.filter((g) => {
    if (!g.fullName.toLowerCase().includes(term) && !g.guestCode.toLowerCase().includes(term)) return false;
    if (status === 'active') return g[type].count > 0;
    if (status === 'inactive') return g[type].count === 0;
    if (status === 'only-link') return g.visit.count > 0 && g.open.count === 0;
    return true;
  }).sort((a, b) => (b[type].lastAt || '').localeCompare(a[type].lastAt || ''));

  return (
    <div className="activity-page">
      <div className="activity-heading">
        <h1 className="kh-display">សកម្មភាពលើធៀប</h1>
        <button type="button" className="cms-btn cms-btn--outline" onClick={refresh} disabled={loading}>
          <RefreshCw size={15} className={loading ? 'animate-spin-slow' : ''} />ធ្វើបច្ចុប្បន្នភាព
        </button>
      </div>
      <p className="activity-note">
        រាប់តាមតំណរបស់ភ្ញៀវនីមួយៗ។ បើមានការផ្ញើតំណបន្ត សកម្មភាពនឹងរាប់ក្រោមឈ្មោះភ្ញៀវដើម។
      </p>
      {failed && <p role="alert">មិនអាចទាញយកស្ថិតិបានទេ។ សូមចុច «ធ្វើបច្ចុប្បន្នភាព» ម្ដងទៀត។</p>}
      {loading && !guests.length && <p role="status">កំពុងទាញយកស្ថិតិ...</p>}
      {(guests.length > 0 || (!failed && !loading)) && (
        <>
          <div className="activity-options" role="group" aria-label="ប្រភេទសកម្មភាព">
            {Object.entries(actions).map(([key, { label, icon: Icon }]) => {
              const total = guests.reduce((sum, g) => sum + g[key].count, 0);
              const reached = guests.filter((g) => g[key].count).length;
              return (
                <button key={key} type="button" className="cms-kpi-card" aria-pressed={type === key}
                  onClick={() => setType(key)}>
                  <span className="activity-label"><Icon size={20} />{label}</span>
                  {type === key && <CheckCircle2 className="activity-check" size={18} aria-hidden="true" />}
                  <span className="activity-count"><strong>{total}</strong> ដង</span>
                  <span className="cms-kpi-card__sub">{reached} ក្នុងចំណោម {guests.length} ធៀប</span>
                </button>
              );
            })}
          </div>
          <section className="cms-card activity-list" aria-label={actions[type].label}>
            <div className="activity-filters">
              <label>
                <Search size={16} aria-hidden="true" />
                <input className="cms-input" type="search" aria-label="ស្វែងរកភ្ញៀវ"
                  placeholder="ស្វែងរកឈ្មោះ ឬលេខកូដ..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </label>
              <select className="cms-select" value={status} aria-label="ច្រោះសកម្មភាព"
                onChange={(e) => setStatus(e.target.value)}>
                <option value="all">ធៀបទាំងអស់</option>
                <option value="active">បាន{actions[type].label}</option>
                <option value="inactive">មិនទាន់{actions[type].label}</option>
                <option value="only-link">ចូលតាមតំណ តែមិនទាន់បើកធៀប</option>
              </select>
            </div>
            <div className="activity-caption">
              <span aria-live="polite">{actions[type].label} · បង្ហាញ {rows.length} ធៀប</span>
              <span>ម៉ោងនៅកម្ពុជា (UTC+7)</span>
            </div>
            {rows.length === 0 ? (
              <p className="activity-empty">រកមិនឃើញធៀបដែលត្រូវនឹងលក្ខខណ្ឌនេះទេ។</p>
            ) : (
              <table className="cms-table">
                <thead>
                  <tr>
                    <th>ឈ្មោះភ្ញៀវ</th><th>ចំនួនដង</th><th>ឧបករណ៍ចុងក្រោយ</th>
                    <th>ពេលចុងក្រោយ</th><th>ប្រវត្តិ</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((g) => (
                    <tr key={g.id} className={g[type].count ? '' : 'activity-unseen'}>
                      <td><strong>{g.fullName}</strong><small>{g.guestCode}</small></td>
                      <td><span className={g[type].count ? 'cms-badge cms-badge--sent' : 'activity-muted'}>{g[type].count} ដង</span></td>
                      <td><Device activity={g[type]} /></td>
                      <td><ActivityTime value={g[type].lastAt} /></td>
                      <td>
                        {g[type].count > 0 && (
                          <button type="button" className="cms-btn cms-btn--outline"
                            aria-label={`ប្រវត្តិ${actions[type].label}របស់ ${g.fullName}`} onClick={() => setHistory(g)}>
                            <History size={16} />ប្រវត្តិ
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
          <p className="activity-note">
            «ចូលតាមតំណ» រាប់ពេលទំព័រធៀបផ្ទាល់ខ្លួនបង្ហាញលើអេក្រង់។ «បើកធៀប» រាប់ពេលចុចប៊ូតុងបើកសំបុត្រអញ្ជើញ។
            {' '}ម៉ូដែល និងកំណែប្រព័ន្ធបង្ហាញតាមព័ត៌មានដែលកម្មវិធីរុករកផ្ដល់ឱ្យ។
          </p>
        </>
      )}
      {history && <GuestHistory guest={history} type={type} onClose={() => setHistory(null)} />}
    </div>
  );
}
