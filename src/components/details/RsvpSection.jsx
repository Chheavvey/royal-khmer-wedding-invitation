import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Heart, Loader2, Send, Users } from 'lucide-react';
import { weddingConfig } from '../../config/weddingConfig';
import { KbachCorner, KhmerDivider } from '../common/KhmerOrnaments';
import { SectionReveal } from '../common/SectionReveal';

export function RsvpSection() {
  const { rsvp } = weddingConfig;

  const [wishes, setWishes] = useState(() => {
    try {
      const saved = localStorage.getItem(rsvp.storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to default wishes if storage unavailable
    }
    return rsvp.defaultWishes;
  });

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
    try {
      localStorage.setItem(rsvp.storageKey, JSON.stringify(wishes));
    } catch {
      // Ignore storage quota issues
    }
  }, [wishes, rsvp.storageKey]);

  const validate = () => {
    const nextErrors = {};
    if (!formData.name.trim()) {
      nextErrors.name = 'សូមបញ្ចូលឈ្មោះរបស់លោកអ្នក / Please enter your name.';
    }
    if (formData.attendance === 'attending' && (formData.guests < 1 || formData.guests > rsvp.maxGuestsPerInvite)) {
      nextErrors.guests = `សូមជ្រើសរើសចំនួនភ្ញៀវចន្លោះ 1 ដល់ ${rsvp.maxGuestsPerInvite}`;
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);

    const payload = {
      id: `rsvp-${Date.now()}`,
      name: formData.name.trim(),
      attendance: formData.attendance,
      guests: formData.attendance === 'attending' ? Number(formData.guests) : 0,
      message: formData.message.trim(),
      createdAt: new Date().toISOString(),
    };

    try {
      // Ready for backend integration: set weddingConfig.rsvp.apiEndpoint to enable live POST
      if (rsvp.apiEndpoint) {
        const res = await fetch(rsvp.apiEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('RSVP submission error');
      } else {
        await new Promise((resolve) => setTimeout(resolve, 650));
      }

      setWishes((prev) => [payload, ...prev]);
      setSubmittedRecord(payload);
    } catch {
      setErrors({
        submit: 'មានបញ្ហាក្នុងការបញ្ជូន សូមព្យាយាមម្ដងទៀត។ / Could not submit, please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedRecord(null);
    setFormData({ name: '', attendance: 'attending', guests: 2, message: '' });
    setErrors({});
  };

  const inputStyle = {
    width: '100%',
    padding: '0.88rem 1rem',
    borderRadius: '12px',
    background: 'rgba(7, 15, 29, 0.65)',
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
            <span className="eyebrow">Kindly Reply</span>
            <h2>ការបញ្ជាក់ការចូលរួម (RSVP)</h2>
            <p className="en-subtitle">Confirm your presence &amp; leave a golden blessing for the couple</p>
            <KhmerDivider maxWidth={280} />
            <p className="kh-body" style={{ fontSize: '0.9rem', color: 'var(--gold-champagne)' }}>
              {rsvp.deadlineKm} • {rsvp.deadlineEn}
            </p>
          </div>
        </SectionReveal>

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
                background: 'rgba(18, 33, 60, 0.78)',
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
                      color: '#070F1D',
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
                  <p className="en-serif" style={{ fontSize: '1.25rem', color: '#FFFDF9', marginTop: '0.2rem' }}>
                    Thank You, {submittedRecord.name}
                  </p>
                  <p
                    className="kh-body"
                    style={{
                      marginTop: '0.85rem',
                      fontSize: '0.94rem',
                      color: 'rgba(250, 246, 238, 0.88)',
                    }}
                  >
                    {submittedRecord.attendance === 'attending'
                      ? `យើងខ្ញុំរីករាយនឹងទទួលស្វាគមន៍លោកអ្នក (ចំនួន ${submittedRecord.guests} នាក់) ក្នុងថ្ងៃមង្គលការ! We look forward to celebrating with you.`
                      : 'សូមអរគុណសម្រាប់ពាក្យជូនពរដ៏មានតម្លៃរបស់លោកអ្នក។ Thank you for sending your warm blessings.'}
                  </p>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="btn-royal-outline"
                    style={{ marginTop: '1.5rem', color: '#F5E6B8' }}
                  >
                    Send Another Response
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                  <div>
                    <label
                      htmlFor="rsvp-name"
                      style={{ display: 'block', marginBottom: '0.45rem', fontSize: '0.9rem', color: 'var(--gold-light)' }}
                    >
                      ឈ្មោះភ្ញៀវកិត្តិយស • Guest Full Name *
                    </label>
                    <input
                      id="rsvp-name"
                      type="text"
                      placeholder="ឧ. លោក សុខ ដារ៉ា / Mr. Sok Dara"
                      value={formData.name}
                      onChange={(e) => {
                        setFormData({ ...formData, name: e.target.value });
                        if (errors.name) setErrors({ ...errors, name: undefined });
                      }}
                      style={inputStyle}
                    />
                    {errors.name && (
                      <p style={{ color: '#FCA5A5', fontSize: '0.8rem', marginTop: '0.35rem' }}>{errors.name}</p>
                    )}
                  </div>

                  <div>
                    <span style={{ display: 'block', marginBottom: '0.45rem', fontSize: '0.9rem', color: 'var(--gold-light)' }}>
                      ការចូលរួម • Attendance Confirmation *
                    </span>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                      {[
                        { value: 'attending', km: 'រីករាយនឹងចូលរួម', en: 'Joyfully Accepts' },
                        { value: 'declining', km: 'មិនអាចចូលរួមបាន', en: 'Unable to Attend' },
                      ].map((opt) => {
                        const active = formData.attendance === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setFormData({ ...formData, attendance: opt.value })}
                            style={{
                              padding: '0.78rem 0.65rem',
                              borderRadius: '12px',
                              border: active
                                ? '1.5px solid #D4AF37'
                                : '1px solid rgba(212, 175, 55, 0.28)',
                              background: active
                                ? 'rgba(212, 175, 55, 0.2)'
                                : 'rgba(7, 15, 29, 0.45)',
                              color: active ? '#F5E6B8' : 'rgba(250, 246, 238, 0.72)',
                              textAlign: 'center',
                              transition: 'all 0.22s ease',
                            }}
                          >
                            <div className="kh-body" style={{ fontSize: '0.86rem', fontWeight: 600 }}>
                              {opt.km}
                            </div>
                            <div style={{ fontSize: '0.72rem', fontFamily: 'var(--font-en-sans)', opacity: 0.85 }}>
                              {opt.en}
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
                        style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.45rem', fontSize: '0.9rem', color: 'var(--gold-light)' }}
                      >
                        <Users size={15} color="#D4AF37" />
                        <span>ចំនួនភ្ញៀវចូលរួម • Number of Guests</span>
                      </label>
                      <select
                        id="rsvp-guests"
                        value={formData.guests}
                        onChange={(e) => setFormData({ ...formData, guests: Number(e.target.value) })}
                        style={{ ...inputStyle, cursor: 'pointer' }}
                      >
                        {Array.from({ length: rsvp.maxGuestsPerInvite }, (_, i) => i + 1).map((num) => (
                          <option key={num} value={num} style={{ background: '#0B1528', color: '#FAF6EE' }}>
                            {num} {num === 1 ? 'នាក់ (Guest)' : 'នាក់ (Guests)'}
                          </option>
                        ))}
                      </select>
                      {errors.guests && (
                        <p style={{ color: '#FCA5A5', fontSize: '0.8rem', marginTop: '0.35rem' }}>{errors.guests}</p>
                      )}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="rsvp-message"
                      style={{ display: 'block', marginBottom: '0.45rem', fontSize: '0.9rem', color: 'var(--gold-light)' }}
                    >
                      ពាក្យជូនពរ • Blessings &amp; Wishes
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
                          បញ្ជាក់ការចូលរួម • Confirm RSVP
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
                background: 'rgba(11, 21, 40, 0.68)',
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
                  <p className="en-serif" style={{ fontSize: '0.98rem', color: 'rgba(230,201,122,0.78)' }}>
                    Golden Wishes Guestbook
                  </p>
                </div>
                <span
                  style={{
                    padding: '0.25rem 0.75rem',
                    borderRadius: '999px',
                    background: 'rgba(212, 175, 55, 0.14)',
                    border: '1px solid rgba(212, 175, 55, 0.38)',
                    fontSize: '0.76rem',
                    color: 'var(--gold-light)',
                  }}
                >
                  {wishes.length} Wishes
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
                      background: 'rgba(18, 33, 60, 0.65)',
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
                      <span style={{ fontWeight: 600, color: 'var(--gold-light)', fontSize: '0.92rem' }}>
                        {wish.name}
                      </span>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          fontSize: '0.72rem',
                          color: wish.attendance === 'attending' ? '#A7F3D0' : 'rgba(245, 230, 184, 0.65)',
                        }}
                      >
                        <Heart size={12} fill="currentColor" />
                        {wish.attendance === 'attending'
                          ? `Attending (${wish.guests})`
                          : 'Warm Wishes'}
                      </span>
                    </div>
                    {wish.message && (
                      <p className="kh-body" style={{ fontSize: '0.88rem', color: 'rgba(250, 246, 238, 0.86)' }}>
                        “{wish.message}”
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
