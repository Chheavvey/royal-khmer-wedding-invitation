import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, KeyRound, Loader2, ShieldCheck } from 'lucide-react';
import { weddingConfig } from '../../config/weddingConfig';
import { loginAdmin, setAdminToken } from '../../services/apiClient';
import { KbachCorner, KhmerDivider } from '../../components/common/KhmerOrnaments';
import '../../styles/cms.css';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('សូមបញ្ចូលពាក្យសម្ងាត់អ្នកគ្រប់គ្រង។');
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      const res = await loginAdmin(password.trim());
      setAdminToken(res.token, true);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'ពាក្យសម្ងាត់មិនត្រឹមត្រូវ។');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main
      className="cms-shell"
      style={{ alignItems: 'center', justifyContent: 'center', padding: '1.25rem' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="cms-modal"
        style={{ maxWidth: '460px', textAlign: 'center' }}
      >
        <div style={{ position: 'absolute', top: 10, left: 10 }}>
          <KbachCorner position="top-left" size={46} />
        </div>
        <div style={{ position: 'absolute', top: 10, right: 10 }}>
          <KbachCorner position="top-right" size={46} />
        </div>

        <div
          style={{
            width: '58px',
            height: '58px',
            borderRadius: '16px',
            margin: '0.25rem auto 0.9rem',
            background: 'linear-gradient(135deg, #F5E6B8 0%, #D4AF37 55%, #9C761F 100%)',
            color: '#1E2609',
            display: 'grid',
            placeItems: 'center',
            boxShadow: '0 10px 28px rgba(212, 175, 55, 0.35)',
          }}
        >
          <ShieldCheck size={28} />
        </div>

        <h1 className="kh-display" style={{ fontSize: '1.35rem', color: 'var(--gold-light)' }}>
          ប្រព័ន្ធគ្រប់គ្រងភ្ញៀវមង្គលការ
        </h1>
        <p className="kh-serif" style={{ fontSize: '0.95rem', color: '#CFE088', marginTop: '0.2rem' }}>
          {weddingConfig.couple.groom.nameKm} ♥ {weddingConfig.couple.bride.nameKm}
        </p>

        <KhmerDivider maxWidth={220} />

        <form onSubmit={handleSubmit} style={{ textAlign: 'left', marginTop: '0.5rem' }}>
          <label htmlFor="admin-password" className="cms-label">
            ពាក្យសម្ងាត់អ្នកគ្រប់គ្រង (Admin Password)
          </label>
          <div style={{ position: 'relative' }}>
            <KeyRound
              size={17}
              color="#D4AF37"
              style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              placeholder="បញ្ចូលពាក្យសម្ងាត់ (លំនាំដើម៖ wedding2027)"
              className="cms-input"
              style={{ paddingLeft: '2.5rem' }}
              autoFocus
            />
          </div>

          {error && (
            <p style={{ color: '#FCA5A5', fontSize: '0.83rem', marginTop: '0.5rem' }}>{error}</p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="cms-btn cms-btn--gold"
            style={{ width: '100%', marginTop: '1.15rem', minHeight: '46px' }}
          >
            {isLoading ? (
              <>
                <Loader2 size={17} className="animate-spin-slow" />
                <span>កំពុងផ្ទៀងផ្ទាត់...</span>
              </>
            ) : (
              <span>ចូលកាន់ផ្ទាំងគ្រប់គ្រង CMS</span>
            )}
          </button>
        </form>

        <p style={{ fontSize: '0.76rem', color: 'rgba(245, 230, 184, 0.68)', marginTop: '1rem' }}>
          ពាក្យសម្ងាត់លំនាំដើម៖ <code style={{ color: '#F5E6B8' }}>wedding2027</code> (អាចប្ដូរក្នុងឯកសារ .env)
        </p>

        <div style={{ marginTop: '1.15rem' }}>
          <Link to="/" className="cms-btn cms-btn--outline" style={{ fontSize: '0.82rem' }}>
            <ArrowLeft size={15} />
            <span>ត្រឡប់ទៅកាន់ទំព័រធៀបការ</span>
          </Link>
        </div>
      </motion.div>
    </main>
  );
}
