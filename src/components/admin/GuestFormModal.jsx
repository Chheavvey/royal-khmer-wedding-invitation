import { useEffect, useState } from 'react';
import { Loader2, Save, X } from 'lucide-react';
import { KbachCorner } from '../common/KhmerOrnaments';

export function GuestFormModal({ isOpen, onClose, onSubmit, initialGuest, groups }) {
  const isEditing = Boolean(initialGuest?.id);

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    groupSlug: 'friends',
    invitedCount: 2,
    invitationStatus: 'pending',
    attendanceStatus: 'pending',
    guestCode: '',
    notes: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialGuest) {
      setFormData({
        fullName: initialGuest.fullName || '',
        phone: initialGuest.phone || '',
        groupSlug: initialGuest.groupSlug || 'friends',
        invitedCount: initialGuest.invitedCount || 2,
        invitationStatus: initialGuest.invitationStatus || 'pending',
        attendanceStatus: initialGuest.attendanceStatus || 'pending',
        guestCode: initialGuest.guestCode || '',
        notes: initialGuest.notes || '',
      });
    } else {
      setFormData({
        fullName: '',
        phone: '',
        groupSlug: groups[0]?.slug || 'groom_family',
        invitedCount: 2,
        invitationStatus: 'pending',
        attendanceStatus: 'pending',
        guestCode: '',
        notes: '',
      });
    }
  }, [isOpen, initialGuest, groups]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fullName.trim()) {
      setError('សូមបញ្ចូលឈ្មោះភ្ញៀវកិត្តិយស។');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await onSubmit({
        ...formData,
        invitedCount: Number(formData.invitedCount) || 1,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'មិនអាចរក្សាទុកព័ត៌មានភ្ញៀវបានទេ។');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cms-modal-backdrop" role="dialog" aria-modal="true">
      <div className="cms-modal">
        <div style={{ position: 'absolute', top: 8, left: 8, pointerEvents: 'none' }}>
          <KbachCorner position="top-left" size={40} />
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.15rem',
          }}
        >
          <h2 className="kh-display" style={{ fontSize: '1.2rem', color: 'var(--gold-light)' }}>
            {isEditing ? 'កែសម្រួលព័ត៌មានភ្ញៀវ' : 'បន្ថែមភ្ញៀវកិត្តិយសថ្មី'}
          </h2>
          <button type="button" onClick={onClose} className="cms-icon-btn" aria-label="បិទ">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
          <div>
            <label htmlFor="guest-name" className="cms-label">
              ឈ្មោះភ្ញៀវកិត្តិយស *
            </label>
            <input
              id="guest-name"
              type="text"
              className="cms-input"
              placeholder="ឧ. ឯកឧត្តម សុខ ដារ៉ា និង លោកជំទាវ"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              autoFocus
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.85rem' }}>
            <div>
              <label htmlFor="guest-phone" className="cms-label">
                លេខទូរស័ព្ទ
              </label>
              <input
                id="guest-phone"
                type="text"
                className="cms-input"
                placeholder="ឧ. 012 345 678"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="guest-group" className="cms-label">
                ក្រុមភ្ញៀវ *
              </label>
              <select
                id="guest-group"
                className="cms-select"
                value={formData.groupSlug}
                onChange={(e) => setFormData({ ...formData, groupSlug: e.target.value })}
              >
                {groups.map((g) => (
                  <option key={g.slug} value={g.slug}>
                    {g.nameKm} ({g.nameEn})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.85rem' }}>
            <div>
              <label htmlFor="guest-count" className="cms-label">
                ចំនួនភ្ញៀវក្នុងមួយធៀប
              </label>
              <input
                id="guest-count"
                type="number"
                min={1}
                max={30}
                className="cms-input"
                value={formData.invitedCount}
                onChange={(e) => setFormData({ ...formData, invitedCount: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="guest-inv-status" className="cms-label">
                ស្ថានភាពធៀបអញ្ជើញ
              </label>
              <select
                id="guest-inv-status"
                className="cms-select"
                value={formData.invitationStatus}
                onChange={(e) => setFormData({ ...formData, invitationStatus: e.target.value })}
              >
                <option value="pending">មិនទាន់អញ្ជើញ (Pending)</option>
                <option value="sent">បានផ្ញើធៀបរួច (Sent)</option>
              </select>
            </div>

            <div>
              <label htmlFor="guest-att-status" className="cms-label">
                ស្ថានភាពចូលរួម
              </label>
              <select
                id="guest-att-status"
                className="cms-select"
                value={formData.attendanceStatus}
                onChange={(e) => setFormData({ ...formData, attendanceStatus: e.target.value })}
              >
                <option value="pending">មិនទាន់ឆ្លើយតប</option>
                <option value="attending">ចូលរួម (Attending)</option>
                <option value="not_attending">មិនអាចចូលរួម</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="guest-code" className="cms-label">
              លេខកូដភ្ញៀវ (Guest ID — ទុកទទេដើម្បីបង្កើតស្វ័យប្រវត្តិ)
            </label>
            <input
              id="guest-code"
              type="text"
              className="cms-input"
              placeholder="ឧ. KMW-1007"
              value={formData.guestCode}
              onChange={(e) => setFormData({ ...formData, guestCode: e.target.value })}
            />
          </div>

          <div>
            <label htmlFor="guest-notes" className="cms-label">
              កំណត់ចំណាំបន្ថែម
            </label>
            <textarea
              id="guest-notes"
              rows={2}
              className="cms-textarea"
              placeholder="ឧ. តុ VIP លេខ ៣ ឬត្រូវការចំណតពិសេស..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          {error && <p style={{ color: '#FCA5A5', fontSize: '0.84rem' }}>{error}</p>}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '0.5rem' }}>
            <button type="button" onClick={onClose} className="cms-btn cms-btn--outline">
              បោះបង់
            </button>
            <button type="submit" disabled={submitting} className="cms-btn cms-btn--gold">
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin-slow" />
                  <span>កំពុងរក្សាទុក...</span>
                </>
              ) : (
                <>
                  <Save size={16} />
                  <span>{isEditing ? 'រក្សាទុកការកែប្រែ' : 'បន្ថែមភ្ញៀវ'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
