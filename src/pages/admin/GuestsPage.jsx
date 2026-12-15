import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  ExternalLink,
  FileSpreadsheet,
  Loader2,
  Printer,
  QrCode,
  Search,
  Share2,
  Trash2,
  Upload,
  UserPlus,
} from 'lucide-react';
import { weddingConfig } from '../../config/weddingConfig';
import {
  createAdminGuest,
  deleteAdminGuest,
  fetchAdminGuests,
  fetchGuestGroups,
  updateAdminGuest,
  updateGuestInvitationStatus,
} from '../../services/apiClient';
import {
  buildGuestInvitationPath,
  buildGuestInvitationUrl,
  buildKhmerShareText,
} from '../../utils/qrUtils';
import { exportGuestsToCsv, exportGuestsToExcel } from '../../utils/spreadsheetUtils';
import { GuestFormModal } from '../../components/admin/GuestFormModal';
import { GuestImportModal } from '../../components/admin/GuestImportModal';
import { GuestShareQrModal } from '../../components/admin/GuestShareQrModal';

function formatShortDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('km-KH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return new Date(iso).toLocaleDateString();
  }
}

export function GuestsPage() {
  const [groups, setGroups] = useState([]);
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bannerMsg, setBannerMsg] = useState('');

  // Search & Filter states
  const [search, setSearch] = useState('');
  const [invitationStatus, setInvitationStatus] = useState('all');
  const [groupSlug, setGroupSlug] = useState('all');
  const [attendanceStatus, setAttendanceStatus] = useState('all');

  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState(null);
  const [sharingGuest, setSharingGuest] = useState(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [deletingGuest, setDeletingGuest] = useState(null);

  useEffect(() => {
    fetchGuestGroups()
      .then((res) => setGroups(res.groups || []))
      .catch(() => {});
  }, []);

  const loadGuests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminGuests({
        search,
        invitationStatus,
        groupSlug,
        attendanceStatus,
      });
      setGuests(res.guests || []);
    } catch {
      // Handled gracefully
    } finally {
      setLoading(false);
    }
  }, [search, invitationStatus, groupSlug, attendanceStatus]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadGuests();
    }, 180);
    const handleShareGuest = async (guest) => {
    const inviteUrl = buildGuestInvitationUrl(guest);
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${weddingConfig.meta.titleKm} — ${guest.fullName}`,
          text: buildKhmerShareText(guest, inviteUrl, false),
          url: inviteUrl,
        });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
    setSharingGuest(guest);
  };

  return () => clearTimeout(timer);
  }, [loadGuests]);

  const showToast = (msg) => {
    setBannerMsg(msg);
    setTimeout(() => setBannerMsg(''), 3500);
  };

  const handleSaveGuest = async (payload) => {
    if (editingGuest?.id) {
      await updateAdminGuest(editingGuest.id, payload);
      showToast('បានកែប្រែព័ត៌មានភ្ញៀវដោយជោគជ័យ!');
    } else {
      await createAdminGuest(payload);
      showToast('បានបន្ថែមភ្ញៀវកិត្តិយសថ្មីដោយជោគជ័យ!');
    }
    await loadGuests();
  };

  const handleToggleInvitationStatus = async (guest) => {
    const nextStatus = guest.invitationStatus === 'sent' ? 'pending' : 'sent';
    try {
      const res = await updateGuestInvitationStatus(guest.id, nextStatus);
      setGuests((prev) => prev.map((g) => (g.id === guest.id ? res.guest : g)));
      if (sharingGuest?.id === guest.id) {
        setSharingGuest(res.guest);
      }
    } catch {
      // Ignore error
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingGuest) return;
    try {
      await deleteAdminGuest(deletingGuest.id);
      setGuests((prev) => prev.filter((g) => g.id !== deletingGuest.id));
      setDeletingGuest(null);
      showToast('បានលុបឈ្មោះភ្ញៀវចេញពីបញ្ជីរួចរាល់។');
    } catch {
      setDeletingGuest(null);
    }
  };

  const totalInvitedInView = guests.reduce((sum, g) => sum + (g.invitedCount || 0), 0);

  const handleShareGuest = async (guest) => {
    const inviteUrl = buildGuestInvitationUrl(guest);
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${weddingConfig.meta.titleKm} — ${guest.fullName}`,
          text: buildKhmerShareText(guest, inviteUrl, false),
          url: inviteUrl,
        });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
    setSharingGuest(guest);
  };

  return (
    <div>
      {/* Print-Only Header */}
      <div className="cms-print-header">
        <h2>{weddingConfig.meta.titleKm} — បញ្ជីរាយនាមភ្ញៀវកិត្តិយស</h2>
        <p>
          {weddingConfig.couple.groom.nameKm} និង {weddingConfig.couple.bride.nameKm} •{' '}
          {weddingConfig.dateTime.displayDateKm}
        </p>
        <p>
          សរុប៖ {guests.length} ធៀប ({totalInvitedInView} នាក់)
        </p>
      </div>

      {/* Top Page Title & Action Buttons */}
      <div
        className="no-print"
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
            គ្រប់គ្រងបញ្ជីភ្ញៀវកិត្តិយស
          </h1>
          <p style={{ fontSize: '0.86rem', color: '#CFE088' }}>
            កំពុងបង្ហាញ៖ {guests.length} ធៀប • ស្មើនឹងភ្ញៀវសរុប {totalInvitedInView} នាក់
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
          <button
            type="button"
            onClick={() => setIsImportOpen(true)}
            className="cms-btn cms-btn--outline"
          >
            <Upload size={15} />
            <span>នាំចូល CSV/Excel</span>
          </button>

          <button
            type="button"
            onClick={() => exportGuestsToExcel(guests)}
            className="cms-btn cms-btn--outline"
          >
            <FileSpreadsheet size={15} />
            <span>នាំចេញ Excel</span>
          </button>

          <button
            type="button"
            onClick={() => exportGuestsToCsv(guests)}
            className="cms-btn cms-btn--outline"
          >
            <Download size={15} />
            <span>នាំចេញ CSV</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="cms-btn cms-btn--outline"
          >
            <Printer size={15} />
            <span>បោះពុម្ព</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingGuest(null);
              setIsFormOpen(true);
            }}
            className="cms-btn cms-btn--gold"
          >
            <UserPlus size={16} />
            <span>បន្ថែមភ្ញៀវថ្មី</span>
          </button>
        </div>
      </div>

      {bannerMsg && (
        <div
          className="cms-card no-print"
          style={{
            padding: '0.75rem 1.1rem',
            marginBottom: '1rem',
            borderColor: 'rgba(52, 211, 153, 0.55)',
            color: '#A7F3D0',
            fontSize: '0.88rem',
          }}
        >
          {bannerMsg}
        </div>
      )}

      {/* Search & Filters Card */}
      <div className="cms-card no-print" style={{ marginBottom: '1.2rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '0.8rem',
          }}
        >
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
              placeholder="ស្វែងរកឈ្មោះ លេខទូរស័ព្ទ ឬលេខកូដ..."
              className="cms-input"
              style={{ paddingLeft: '2.35rem' }}
            />
          </div>

          <select
            value={invitationStatus}
            onChange={(e) => setInvitationStatus(e.target.value)}
            className="cms-select"
            aria-label="ច្រោះតាមស្ថានភាពធៀប"
          >
            <option value="all">ស្ថានភាពធៀប៖ ទាំងអស់</option>
            <option value="pending">មិនទាន់អញ្ជើញ (Pending)</option>
            <option value="sent">បានផ្ញើធៀបរួច (Sent)</option>
          </select>

          <select
            value={groupSlug}
            onChange={(e) => setGroupSlug(e.target.value)}
            className="cms-select"
            aria-label="ច្រោះតាមក្រុមភ្ញៀវ"
          >
            <option value="all">ក្រុមភ្ញៀវ៖ ទាំងអស់</option>
            {groups.map((g) => (
              <option key={g.slug} value={g.slug}>
                {g.nameKm} ({g.nameEn})
              </option>
            ))}
          </select>

          <select
            value={attendanceStatus}
            onChange={(e) => setAttendanceStatus(e.target.value)}
            className="cms-select"
            aria-label="ច្រោះតាមការចូលរួម"
          >
            <option value="all">ការចូលរួម៖ ទាំងអស់</option>
            <option value="attending">បញ្ជាក់ចូលរួម (Attending)</option>
            <option value="not_attending">មិនអាចចូលរួម (Not Attending)</option>
            <option value="pending">មិនទាន់ឆ្លើយតប</option>
          </select>
        </div>
      </div>

      {/* Guests Data Table */}
      <div className="cms-card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '3rem 1rem', textAlign: 'center' }}>
            <Loader2 size={24} color="#D4AF37" className="animate-spin-slow" style={{ margin: '0 auto 0.6rem' }} />
            <p style={{ color: 'var(--gold-light)', fontSize: '0.9rem' }}>កំពុងទាញយកបញ្ជីភ្ញៀវ...</p>
          </div>
        ) : guests.length === 0 ? (
          <div style={{ padding: '3rem 1rem', textAlign: 'center', color: 'rgba(247, 250, 238, 0.72)' }}>
            រកមិនឃើញឈ្មោះភ្ញៀវដែលត្រូវនឹងការស្វែងរកនេះទេ។
          </div>
        ) : (
          <div className="cms-table-wrap" style={{ border: 'none', borderRadius: 0 }}>
            <table className="cms-table">
              <thead>
                <tr>
                  <th>លេខកូដ</th>
                  <th>ឈ្មោះភ្ញៀវកិត្តិយស</th>
                  <th>លេខទូរស័ព្ទ</th>
                  <th>ក្រុមភ្ញៀវ</th>
                  <th>ចំនួនភ្ញៀវ</th>
                  <th>ស្ថានភាពធៀប</th>
                  <th>ការចូលរួម / Check-in</th>
                  <th>កំណត់ចំណាំ</th>
                  <th>ថ្ងៃបង្កើត</th>
                  <th className="no-print" style={{ textAlign: 'right' }}>
                    សកម្មភាព
                  </th>
                </tr>
              </thead>
              <tbody>
                {guests.map((g) => (
                  <tr key={g.id}>
                    <td>
                      <code style={{ color: '#CFE088', fontWeight: 700, fontSize: '0.82rem' }}>
                        {g.guestCode}
                      </code>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: '#FFFDF9' }}>{g.fullName}</div>
                    </td>
                    <td>{g.phone || '—'}</td>
                    <td>{g.groupNameKm}</td>
                    <td>
                      <strong>{g.invitedCount}</strong> នាក់
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleToggleInvitationStatus(g)}
                        title="ចុចដើម្បីប្ដូរស្ថានភាពធៀប (Pending / Sent)"
                        className={`cms-badge ${
                          g.invitationStatus === 'sent' ? 'cms-badge--sent' : 'cms-badge--pending'
                        }`}
                      >
                        {g.invitationStatus === 'sent' ? (
                          <>
                            <CheckCircle2 size={12} />
                            <span>បានផ្ញើធៀបរួច</span>
                          </>
                        ) : (
                          <>
                            <Clock size={12} />
                            <span>មិនទាន់អញ្ជើញ</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', alignItems: 'flex-start' }}>
                        <span
                          className={`cms-badge ${
                            g.attendanceStatus === 'attending'
                              ? 'cms-badge--attending'
                              : g.attendanceStatus === 'not_attending'
                                ? 'cms-badge--declined'
                                : 'cms-badge--pending'
                          }`}
                        >
                          {g.attendanceStatus === 'attending'
                            ? `ចូលរួម (${g.confirmedCount || g.invitedCount})`
                            : g.attendanceStatus === 'not_attending'
                              ? 'មិនអាចចូលរួម'
                              : 'រង់ចាំ RSVP'}
                        </span>
                        {g.checkedIn && (
                          <span className="cms-badge cms-badge--attending" style={{ fontSize: '0.7rem' }}>
                            ✓ បាន Check-in ({g.checkedInCount} នាក់)
                          </span>
                        )}
                      </div>
                    </td>
                    <td style={{ maxWidth: '180px' }}>
                      <span
                        style={{
                          display: 'block',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          color: 'rgba(245, 230, 184, 0.85)',
                          fontSize: '0.82rem',
                        }}
                        title={g.notes}
                      >
                        {g.notes || '—'}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'rgba(247, 250, 238, 0.72)' }}>
                      {formatShortDate(g.createdAt)}
                    </td>
                    <td className="no-print" style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.38rem' }}>
                        <a
                          href={buildGuestInvitationPath(g)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="cms-icon-btn"
                          title="បើកមើលធៀបអញ្ជើញភ្ញៀវនេះ"
                        >
                          <ExternalLink size={15} />
                        </a>
                        <button
                          type="button"
                          onClick={() => setSharingGuest(g)}
                          className="cms-icon-btn"
                          title="បង្ហាញ QR Code"
                        >
                          <QrCode size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleShareGuest(g)}
                          className="cms-icon-btn"
                          title="ចែករំលែកធៀប (Share)"
                        >
                          <Share2 size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingGuest(g);
                            setIsFormOpen(true);
                          }}
                          className="cms-icon-btn"
                          title="កែសម្រួល"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingGuest(g)}
                          className="cms-icon-btn"
                          style={{ color: '#FCA5A5', borderColor: 'rgba(248, 113, 113, 0.35)' }}
                          title="លុបភ្ញៀវ"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <GuestFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleSaveGuest}
        initialGuest={editingGuest}
        groups={groups}
      />

      {/* Personalized Invitation Link & QR Share Modal */}
      <GuestShareQrModal
        guest={sharingGuest}
        onClose={() => setSharingGuest(null)}
        onMarkSent={handleToggleInvitationStatus}
      />

      {/* CSV / Excel Import Modal */}
      <GuestImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImported={(res) => {
          loadGuests();
          showToast(
            `បាននាំចូលភ្ញៀវថ្មីចំនួន ${res.importedCount} ធៀបដោយជោគជ័យ (រំលងជាន់គ្នា៖ ${res.duplicateCount})!`
          );
        }}
      />

      {/* Delete Confirmation Modal */}
      {deletingGuest && (
        <div className="cms-modal-backdrop" role="dialog" aria-modal="true">
          <div className="cms-modal" style={{ maxWidth: '420px', textAlign: 'center' }}>
            <h3 className="kh-display" style={{ fontSize: '1.15rem', color: '#FECACA', marginBottom: '0.6rem' }}>
              បញ្ជាក់ការលុបឈ្មោះភ្ញៀវ
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'rgba(247, 250, 238, 0.9)', marginBottom: '1.25rem' }}>
              តើលោកអ្នកពិតជាចង់លុបភ្ញៀវ <strong>«{deletingGuest.fullName}»</strong> ({deletingGuest.guestCode})
              ចេញពីបញ្ជីមែនទេ?
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.65rem' }}>
              <button
                type="button"
                onClick={() => setDeletingGuest(null)}
                className="cms-btn cms-btn--outline"
              >
                បោះបង់
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="cms-btn cms-btn--danger"
              >
                <Trash2 size={15} />
                <span>បញ្ជាក់ការលុប</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
