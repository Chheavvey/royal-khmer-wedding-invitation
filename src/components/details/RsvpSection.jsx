import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Download, Heart, Loader2, QrCode, Send, Users } from 'lucide-react';
import { weddingConfig } from '../../config/weddingConfig';
import { useGuest } from '../../context/GuestContext';
import { fetchPublicWishes, submitPublicRsvp } from '../../services/apiClient';
import {
  buildGuestInvitationUrl,
  downloadRoyalGuestQrCard,
  generateQrDataUrl,
} from '../../utils/qrUtils';
import { KbachCorner, KhmerDivider } from '../common/KhmerOrnaments';
import { SectionReveal } from '../common/SectionReveal';

export function RsvpSection() {
  const { rsvp } = weddingConfig;
  const { guest, guestCode, refreshGuest } = useGuest();

  const [wishes, setWishes] = useState(rsvp.defaultWishes);
  const [qrDataUrl, setQrDataUrl] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    attendance: 'attending',
    guests: 2,
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);

  useEffect(() => {
    let active = true;
    fetchPublicWishes()
      .then((res) => {
        if (active && Array.isArray(res.wishes) && res.wishes.length > 0) {
          setWishes(res.wishes);
        }
      })
      .catch(() => {
        // Keep default wishes if backend temporarily unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!guest) {
      setQrDataUrl('');
      return;
    }
    setFormData((prev) => ({
      ...prev,
      name: prev.name || guest.fullName,
      guests: guest.invitedCount || prev.guests,
    }));

    const inviteUrl = buildGuestInvitationUrl(guest.guestCode);
    generateQrDataUrl(inviteUrl, 220)
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [guest]);

  const maxSelectableGuests = Math.max(rsvp.maxGuestsPerInvite, guest?.invitedCount || 0);

  const validate = () => {
    const nextErrors = {};
    if (!formData.name.trim()) {
      nextErrors.name = 'សូមមេត្តាបញ្ចូលឈ្មោះរបស់លោកអ្នកជាមុនសិន។';
    }
    if (
      formData.attendance === 'attending' &&
      (formData.guests < 1 || formData.guests > maxSelectableGuests)
    ) {
      nextErrors.guests = `សូមជ្រើសរើសចំនួនភ្ញៀវចន្លោះ ១ ដល់ ${maxSelectableGuests} នាក់`;
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setErrors({});

    try {
      const apiRes = await submitPublicRsvp({
        guestCode: guestCode || undefined,
        name: formData.name.trim(),
        attendance: formData.attendance === 'attending' ? 'attending' : 'not_attending',
        guests: formData.attendance === 'attending' ? Number(formData.guests) : 0,
        message: formData.message.trim(),
      });

      const savedRecord = apiRes.rsvp;
      setWishes((prev) => [savedRecord, ...prev]);
      setSubmittedRecord(savedRecord);
      if (guestCode) {
        refreshGuest();
      }
    } catch (err) {
      setErrors({
        submit: err.message || 'មានបញ្ហាក្នុងការបញ្ជូន សូមព្យាយាមម្ដងទៀត។',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedRecord(null);
    setFormData({
      name: guest?.fullName || '',
      attendance: 'attending',
      guests: guest?.invitedCount || 2,
      message: '',
    });
    setErrors({});
  };

  const inputStyle = {
    width: '100%',
    padding: '0.88rem 1rem',
    borderRadius: '12px',
    background: 'rgba(30, 38, 9, 0.65)',
    border: '1px solid rgba(212, 175, 55, 0.42)',
    color: '#FFFDF9',
    fontSize: '0.96rem',
    outline: 'none',
    transition: 'border-color 0.25s ease, box-shadow 0.25s ease',
  };

  return (
    <section id="rsvp" className="section-shell navy-royal-surface">
      <div className="section-inner" style={{ maxWidth: '1040px' }}>
        <SectionReveal>
          <div className="section-heading">
            <span className="eyebrow kh-serif" style={{ letterSpacing: '0.04em', textTransform: 'none' }}>
              សូមមេត្តាឆ្លើយតប
            </span>
            <h2>ការបញ្ជាក់ការចូលរួម</h2>
            <p className="kh-serif" style={{ fontSize: '0.96rem', color: 'rgba(245, 230, 184, 0.88)' }}>
              សូមមេត្តាបញ្ជាក់វត្តមាន និងផ្ញើពាក្យជូនពរដ៏មានតម្លៃដល់គូស្វាមីភរិយាថ្មី
            </p>
            <KhmerDivider maxWidth={280} />
            <p className="kh-body" style={{ fontSize: '0.9rem', color: 'var(--gold-champagne)' }}>
              {rsvp.deadlineKm}
            </p>
          </div>
        </SectionReveal>

        {guest && qrDataUrl && (
          <SectionReveal delay={0.06}>
            <div
              style={{
                maxWidth: '640px',
                margin: '0 auto 2rem',
                padding: 'clamp(1.25rem, 3.2vw, 1.85rem)',
                borderRadius: '24px',
                background:
                  'radial-gradient(circle at 50% 12%, rgba(168, 197, 53, 0.22) 0%, transparent 60%), linear-gradient(168deg, rgba(48, 62, 16, 0.92) 0%, rgba(29, 38, 9, 0.96) 100%)',
                border: '1.5px solid rgba(212, 175, 55, 0.65)',
                boxShadow: '0 20px 52px rgba(0, 0, 0, 0.38)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '1.35rem',
                textAlign: 'left',
              }}
            >
              <div
                style={{
                  padding: '0.6rem',
                  borderRadius: '18px',
                  background: '#FFFDF8',
                  border: '2px solid #D4AF37',
                  flexShrink: 0,
                }}
              >
                <img
                  src={qrDataUrl}
                  alt={`ប័ណ្ណ QR របស់ ${guest.fullName}`}
                  style={{ width: '132px', height: '132px', display: 'block' }}
                />
              </div>

              <div style={{ flex: '1 1 240px' }}>
                <div
                  className="kh-serif"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    fontSize: '0.82rem',
                    color: '#CFE088',
                    marginBottom: '0.25rem',
                  }}
                >
                  <QrCode size={15} />
                  <span>ប័ណ្ណ QR ចូលរួមពិធីផ្ទាល់ខ្លួន</span>
                </div>
                <h3 className="kh-serif" style={{ fontSize: '1.15rem', color: 'var(--gold-light)', fontWeight: 700 }}>
                  {guest.fullName}
                </h3>
                <p className="kh-body" style={{ fontSize: '0.86rem', color: 'rgba(247, 250, 238, 0.88)', marginTop: '0.2rem' }}>
                  លេខកូដធៀប៖ <strong>{guest.guestCode}</strong> • ចំនួនភ្ញៀវ៖ <strong>{guest.invitedCount} នាក់</strong>
                </p>
                <p className="kh-body" style={{ fontSize: '0.8rem', color: 'rgba(245, 230, 184, 0.8)', marginTop: '0.25rem' }}>
                  សូមរក្សាទុក ឬបង្ហាញ QR នេះនៅកន្លែងទទួលភ្ញៀវក្នុងថ្ងៃមង្គលការ
                </p>
                <button
                  type="button"
                  onClick={() =>
                    downloadRoyalGuestQrCard(guest, buildGuestInvitationUrl(guest.guestCode))
                  }
                  className="btn-royal-outline"
                  style={{
                    marginTop: '0.8rem',
                    padding: '0.5rem 1.1rem',
                    minHeight: '38px',
                    fontSize: '0.82rem',
                    color: '#F5E6B8',
                  }}
                >
                  <Download size={14} />
                  <span className="kh-body">ទាញយកប័ណ្ណ QR (PNG)</span>
                </button>
              </div>
            </div>
          </SectionReveal>
        )}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 'clamp(1.5rem, 3.5vw, 2.5rem)',
            alignItems: 'start',
          }}
        >
          {/* RSVP Form Card */}
          <SectionReveal delay={0.1}>
            <div
              style={{
                position: 'relative',
                padding: 'clamp(1.5rem, 4vw, 2.5rem)',
                borderRadius: '24px',
                background: 'rgba(54, 70, 17, 0.78)',
                border: '1.5px solid rgba(212, 175, 55, 0.5)',
                boxShadow: '0 24px 60px rgba(0, 0, 0, 0.35)',
                backdropFilter: 'blur(14px)',
              }}
            >
              <div style={{ position: 'absolute', top: 8, left: 8 }}>
                <KbachCorner position="top-left" size={44} />
              </div>
              <div style={{ position: 'absolute', top: 8, right: 8 }}>
                <KbachCorner position="top-right" size={44} />
              </div>

              {submittedRecord ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  style={{ textAlign: 'center', padding: '1.5rem 0.5rem' }}
                >
                  <div
                    style={{
                      width: '68px',
                      height: '68px',
                      borderRadius: '50%',
                      margin: '0 auto 1rem',
                      background: 'linear-gradient(135deg, #F5E6B8 0%, #D4AF37 100%)',
                      color: '#1E2609',
                      display: 'grid',
                      placeItems: 'center',
                      boxShadow: '0 0 28px rgba(212, 175, 55, 0.45)',
                    }}
                  >
                    <CheckCircle2 size={34} />
                  </div>
                  <h3 className="kh-display" style={{ fontSize: '1.3rem', color: 'var(--gold-light)' }}>
                    សូមអរគុណចំពោះការឆ្លើយតប!
                  </h3>
                  <p className="kh-serif" style={{ fontSize: '1.12rem', color: '#FFFDF9', marginTop: '0.25rem' }}>
                    សូមគោរពអរគុណ {submittedRecord.name}
                  </p>
                  <p
                    className="kh-body"
                    style={{
                      marginTop: '0.85rem',
                      fontSize: '0.94rem',
                      color: 'rgba(250, 246, 238, 0.9)',
                    }}
                  >
                    {submittedRecord.attendance === 'attending'
                      ? `យើងខ្ញុំរីករាយនឹងទទួលស្វាគមន៍លោកអ្នក (ចំនួន ${submittedRecord.guests} នាក់) ក្នុងថ្ងៃមង្គលការរបស់យើងខ្ញុំ!`
                      : 'សូមអរគុណសម្រាប់ពាក្យជូនពរដ៏មានតម្លៃរបស់លោកអ្នក។'}
                  </p>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="btn-royal-outline"
                    style={{ marginTop: '1.5rem', color: '#F5E6B8' }}
                  >
                    <span className="kh-body">ផ្ញើការឆ្លើយតបម្ដងទៀត</span>
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                  <div>
                    <label
                      htmlFor="rsvp-name"
                      className="kh-serif"
                      style={{ display: 'block', marginBottom: '0.45rem', fontSize: '0.92rem', color: 'var(--gold-light)' }}
                    >
                      ឈ្មោះភ្ញៀវកិត្តិយស *
                    </label>
                    <input
                      id="rsvp-name"
                      type="text"
                      placeholder="ឧ. លោក សុខ ដារ៉ា និងភរិយា"
                      value={formData.name}
                      onChange={(e) => {
                        setFormData({ ...formData, name: e.target.value });
                        if (errors.name) setErrors({ ...errors, name: undefined });
                      }}
                      style={inputStyle}
                    />
                    {errors.name && (
                      <p style={{ color: '#FCA5A5', fontSize: '0.82rem', marginTop: '0.35rem' }}>{errors.name}</p>
                    )}
                  </div>

                  <div>
                    <span
                      className="kh-serif"
                      style={{ display: 'block', marginBottom: '0.45rem', fontSize: '0.92rem', color: 'var(--gold-light)' }}
                    >
                      ការចូលរួម *
                    </span>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                      {[
                        { value: 'attending', km: 'រីករាយនឹងចូលរួម' },
                        { value: 'declining', km: 'មិនអាចចូលរួមបាន' },
                      ].map((opt) => {
                        const active = formData.attendance === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setFormData({ ...formData, attendance: opt.value })}
                            style={{
                              padding: '0.82rem 0.65rem',
                              borderRadius: '12px',
                              border: active
                                ? '1.5px solid #A8C535'
                                : '1px solid rgba(212, 175, 55, 0.28)',
                              background: active
                                ? 'rgba(168, 197, 53, 0.24)'
                                : 'rgba(30, 38, 9, 0.45)',
                              color: active ? '#F5E6B8' : 'rgba(250, 246, 238, 0.78)',
                              textAlign: 'center',
                              transition: 'all 0.22s ease',
                            }}
                          >
                            <div className="kh-body" style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                              {opt.km}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {formData.attendance === 'attending' && (
                    <div>
                      <label
                        htmlFor="rsvp-guests"
                        className="kh-serif"
                        style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.45rem', fontSize: '0.92rem', color: 'var(--gold-light)' }}
                      >
                        <Users size={15} color="#D4AF37" />
                        <span>ចំនួនភ្ញៀវចូលរួម</span>
                      </label>
                      <select
                        id="rsvp-guests"
                        value={formData.guests}
                        onChange={(e) => setFormData({ ...formData, guests: Number(e.target.value) })}
                        style={{ ...inputStyle, cursor: 'pointer' }}
                      >
                        {Array.from({ length: maxSelectableGuests }, (_, i) => i + 1).map((num) => (
                          <option key={num} value={num} style={{ background: '#2D390E', color: '#F7FAEE' }}>
                            {num} នាក់
                          </option>
                        ))}
                      </select>
                      {errors.guests && (
                        <p style={{ color: '#FCA5A5', fontSize: '0.82rem', marginTop: '0.35rem' }}>{errors.guests}</p>
                      )}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="rsvp-message"
                      className="kh-serif"
                      style={{ display: 'block', marginBottom: '0.45rem', fontSize: '0.92rem', color: 'var(--gold-light)' }}
                    >
                      ពាក្យជូនពរ
                    </label>
                    <textarea
                      id="rsvp-message"
                      rows={3}
                      placeholder="សូមសរសេរពាក្យជូនពរដល់គូស្វាមីភរិយាថ្មី..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      style={{ ...inputStyle, resize: 'vertical', minHeight: '92px' }}
                    />
                  </div>

                  {errors.submit && (
                    <p style={{ color: '#FCA5A5', fontSize: '0.85rem' }}>{errors.submit}</p>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-royal-gold"
                    style={{ width: '100%', marginTop: '0.25rem' }}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={18} className="animate-spin-slow" />
                        <span>កំពុងបញ្ជូន...</span>
                      </>
                    ) : (
                      <>
                        <Send size={17} />
                        <span className="kh-body" style={{ fontWeight: 700 }}>
                          បញ្ជាក់ការចូលរួម
                        </span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </SectionReveal>

          {/* Guestbook Wishes Wall */}
          <SectionReveal delay={0.18}>
            <div
              style={{
                padding: 'clamp(1.4rem, 3.5vw, 2rem)',
                borderRadius: '24px',
                background: 'rgba(45, 57, 14, 0.68)',
                border: '1px solid rgba(212, 175, 55, 0.35)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '1.1rem',
                  paddingBottom: '0.75rem',
                  borderBottom: '1px solid rgba(212, 175, 55, 0.25)',
                }}
              >
                <div>
                  <h3 className="kh-serif" style={{ fontSize: '1.1rem', color: 'var(--gold-light)', fontWeight: 600 }}>
                    សារជូនពរពីភ្ញៀវកិត្តិយស
                  </h3>
                  <p className="kh-body" style={{ fontSize: '0.84rem', color: 'rgba(230,201,122,0.82)' }}>
                    កម្រងពាក្យជូនពរមង្គលការ
                  </p>
                </div>
                <span
                  className="kh-body"
                  style={{
                    padding: '0.25rem 0.75rem',
                    borderRadius: '999px',
                    background: 'rgba(212, 175, 55, 0.14)',
                    border: '1px solid rgba(212, 175, 55, 0.38)',
                    fontSize: '0.78rem',
                    color: 'var(--gold-light)',
                  }}
                >
                  {wishes.length} សារជូនពរ
                </span>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.9rem',
                  maxHeight: '390px',
                  overflowY: 'auto',
                  paddingRight: '0.35rem',
                }}
              >
                {wishes.map((wish) => (
                  <div
                    key={wish.id}
                    style={{
                      padding: '1rem 1.1rem',
                      borderRadius: '16px',
                      background: 'rgba(54, 70, 17, 0.65)',
                      border: '1px solid rgba(212, 175, 55, 0.22)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        marginBottom: '0.35rem',
                      }}
                    >
                      <span className="kh-serif" style={{ fontWeight: 600, color: 'var(--gold-light)', fontSize: '0.92rem' }}>
                        {wish.name}
                      </span>
                      <span
                        className="kh-body"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          fontSize: '0.74rem',
                          color: wish.attendance === 'attending' ? '#A7F3D0' : 'rgba(245, 230, 184, 0.7)',
                        }}
                      >
                        <Heart size={12} fill="currentColor" />
                        {wish.attendance === 'attending'
                          ? `ចូលរួម (${wish.guests} នាក់)`
                          : 'ផ្ញើពាក្យជូនពរ'}
                      </span>
                    </div>
                    {wish.message && (
                      <p className="kh-body" style={{ fontSize: '0.88rem', color: 'rgba(250, 246, 238, 0.88)' }}>
                        «{wish.message}»
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </SectionReveal>
        </div>
      </div>
    </section>
  );
}
