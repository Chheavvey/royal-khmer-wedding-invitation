import { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import {
  AlertTriangle,
  Camera,
  CameraOff,
  CheckCircle2,
  ImageUp,
  Loader2,
  RotateCcw,
  Search,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  confirmAdminCheckin,
  fetchAdminCheckins,
  lookupCheckinGuest,
  undoAdminCheckin,
} from '../../services/apiClient';

function formatDateTimeKm(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString('km-KH', {
      dateStyle: 'medium',
      timeStyle: 'medium',
    });
  } catch {
    return new Date(iso).toLocaleString();
  }
}

export function CheckinPage() {
  const [stats, setStats] = useState({
    totalInvitations: 0,
    totalInvitedPeople: 0,
    checkedInInvitations: 0,
    totalCheckedInGuests: 0,
  });
  const [checkins, setCheckins] = useState([]);
  const [loadingList, setLoadingList] = useState(true);

  // Camera Scanner State
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const lastScannedRef = useRef('');

  // Search & Selected Guest Verification State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedGuest, setSelectedGuest] = useState(null);
  const [arrivedCount, setArrivedCount] = useState(2);
  const [submittingCheckin, setSubmittingCheckin] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState(null);

  const loadCheckins = useCallback(async () => {
    setLoadingList(true);
    try {
      const res = await fetchAdminCheckins();
      if (res.stats) setStats(res.stats);
      setCheckins(res.checkins || []);
    } catch {
      // Handled gracefully
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    loadCheckins();
  }, [loadCheckins]);

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => () => stopCamera(), [stopCamera]);

  const selectGuestForVerification = useCallback((guestObj) => {
    if (!guestObj) return;
    setSelectedGuest(guestObj);
    const defaultArrived =
      guestObj.confirmedCount > 0 ? guestObj.confirmedCount : guestObj.invitedCount || 1;
    setArrivedCount(defaultArrived);
    if (guestObj.checkedIn) {
      setStatusFeedback({
        type: 'duplicate',
        text: `ភ្ញៀវ «${guestObj.fullName}» បាន Check-in រួចហើយកាលពី ${formatDateTimeKm(
          guestObj.checkedInAt
        )}!`,
      });
    } else {
      setStatusFeedback(null);
    }
  }, []);

  const handleQrPayloadDetected = useCallback(
    async (rawQrText) => {
      if (!rawQrText || rawQrText === lastScannedRef.current) return;
      lastScannedRef.current = rawQrText;
      setTimeout(() => {
        lastScannedRef.current = '';
      }, 2800);

      try {
        const res = await lookupCheckinGuest(rawQrText);
        if (res.exactGuest) {
          selectGuestForVerification(res.exactGuest);
          setSearchResults([]);
        } else if (res.matches?.length > 0) {
          selectGuestForVerification(res.matches[0]);
        } else {
          setSelectedGuest(null);
          setStatusFeedback({
            type: 'error',
            text: `រកមិនឃើញទិន្នន័យភ្ញៀវសម្រាប់កូដ QR៖ ${rawQrText}`,
          });
        }
      } catch (err) {
        setStatusFeedback({
          type: 'error',
          text: err.message || 'មិនអាចស្វែងរកទិន្នន័យ QR នេះបានទេ។',
        });
      }
    },
    [selectGuestForVerification]
  );

  const startCamera = async () => {
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);

      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.setAttribute('playsinline', 'true');
          videoRef.current.play().catch(() => {});
        }
      });

      const scanFrame = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'dontInvert',
          });
          if (code?.data) {
            handleQrPayloadDetected(code.data);
          }
        }
        rafRef.current = requestAnimationFrame(scanFrame);
      };

      rafRef.current = requestAnimationFrame(scanFrame);
    } catch {
      setCameraError(
        'មិនអាចបើកកាមេរ៉ាបានទេ (សូមអនុញ្ញាតសិទ្ធិកាមេរ៉ា ឬប្រើការបង្ហោះរូបភាព QR / ស្វែងរកឈ្មោះដោយដៃ)។'
      );
      setCameraActive(false);
    }
  };

  // Decode QR from Uploaded Screenshot / PNG Card
  const handleQrImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const decoded = jsQR(imageData.data, imageData.width, imageData.height);
        if (decoded?.data) {
          handleQrPayloadDetected(decoded.data);
        } else {
          setStatusFeedback({
            type: 'error',
            text: 'រកមិនឃើញកូដ QR នៅក្នុងរូបភាពនេះទេ។ សូមជ្រើសរើសរូបភាពប័ណ្ណ QR ម្ដងទៀត។',
          });
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Manual Search
  const handleManualSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    try {
      const res = await lookupCheckinGuest(searchQuery.trim());
      if (res.exactGuest) {
        selectGuestForVerification(res.exactGuest);
        setSearchResults([]);
      } else {
        setSearchResults(res.matches || []);
        if ((res.matches || []).length === 1) {
          selectGuestForVerification(res.matches[0]);
        } else if ((res.matches || []).length === 0) {
          setSelectedGuest(null);
          setStatusFeedback({
            type: 'error',
            text: 'រកមិនឃើញឈ្មោះ ឬលេខកូដភ្ញៀវនេះទេ។',
          });
        }
      }
    } catch (err) {
      setStatusFeedback({ type: 'error', text: err.message });
    }
  };

  const handleConfirmArrival = async () => {
    if (!selectedGuest) return;
    setSubmittingCheckin(true);
    try {
      const res = await confirmAdminCheckin({
        guestId: selectedGuest.id,
        checkedInCount: Number(arrivedCount) || 1,
      });
      setSelectedGuest(res.guest);
      setStatusFeedback({
        type: 'success',
        text: `បានបញ្ជាក់វត្តមានភ្ញៀវ «${res.guest.fullName}» (${res.guest.checkedInCount} នាក់) ដោយជោគជ័យ!`,
      });
      await loadCheckins();
    } catch (err) {
      if (err.status === 409 && err.payload?.guest) {
        setSelectedGuest(err.payload.guest);
        setStatusFeedback({
          type: 'duplicate',
          text: err.message,
        });
      } else {
        setStatusFeedback({
          type: 'error',
          text: err.message || 'មានបញ្ហាក្នុងការ Check-in។',
        });
      }
    } finally {
      setSubmittingCheckin(false);
    }
  };

  const handleUndoCheckin = async (guestId) => {
    try {
      await undoAdminCheckin(guestId);
      if (selectedGuest?.id === guestId) {
        setSelectedGuest({ ...selectedGuest, checkedIn: false, checkedInAt: null, checkedInCount: 0 });
      }
      setStatusFeedback(null);
      await loadCheckins();
    } catch {
      // Ignore
    }
  };

  return (
    <div>
      {/* Top Header & Live Check-in Counter */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          marginBottom: '1.3rem',
        }}
      >
        <div>
          <h1 className="kh-display" style={{ fontSize: 'clamp(1.25rem, 2.8vw, 1.65rem)', color: 'var(--gold-light)' }}>
            ប្រព័ន្ធស្កេនវត្តមានភ្ញៀវថ្ងៃមង្គលការ (QR Check-in)
          </h1>
          <p style={{ fontSize: '0.86rem', color: '#CFE088' }}>
            ស្កេនកូដ QR ឬស្វែងរកឈ្មោះភ្ញៀវដោយដៃ ដើម្បីកត់ត្រាវត្តមាន និងការពារការស្កេនជាន់គ្នា
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.9rem',
            padding: '0.75rem 1.25rem',
            borderRadius: '18px',
            background: 'linear-gradient(135deg, rgba(168, 197, 53, 0.22), rgba(212, 175, 55, 0.2))',
            border: '1.5px solid rgba(212, 175, 55, 0.65)',
          }}
        >
          <UserCheck size={26} color="#F5E6B8" />
          <div>
            <div style={{ fontSize: '0.78rem', color: '#CFE088' }}>ភ្ញៀវបាន Check-in សរុប</div>
            <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#FFFDF9' }}>
              {stats.totalCheckedInGuests} នាក់{' '}
              <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--gold-light)' }}>
                ({stats.checkedInInvitations} / {stats.totalInvitations} ធៀប)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Scanner & Verification Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
          gap: '1.25rem',
          marginBottom: '1.5rem',
          alignItems: 'start',
        }}
      >
        {/* Left: QR Scanner + Manual Lookup */}
        <section className="cms-card">
          <h2 className="kh-serif" style={{ fontSize: '1.05rem', color: 'var(--gold-light)', fontWeight: 700, marginBottom: '0.9rem' }}>
            ១. ស្កេនកូដ QR ឬស្វែងរកភ្ញៀវ
          </h2>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '1rem' }}>
            {!cameraActive ? (
              <button type="button" onClick={startCamera} className="cms-btn cms-btn--gold">
                <Camera size={16} />
                <span>បើកកាមេរ៉ាស្កេន QR</span>
              </button>
            ) : (
              <button type="button" onClick={stopCamera} className="cms-btn cms-btn--danger">
                <CameraOff size={16} />
                <span>បិទកាមេរ៉ា</span>
              </button>
            )}

            <label htmlFor="qr-image-upload" className="cms-btn cms-btn--outline" style={{ cursor: 'pointer' }}>
              <ImageUp size={16} />
              <span>ស្កេនពីរូបភាព QR</span>
              <input
                id="qr-image-upload"
                type="file"
                accept="image/*"
                onChange={handleQrImageUpload}
                style={{ display: 'none' }}
              />
            </label>
          </div>

          {cameraError && (
            <p style={{ fontSize: '0.83rem', color: '#FCA5A5', marginBottom: '0.85rem' }}>{cameraError}</p>
          )}

          {cameraActive && (
            <div
              style={{
                position: 'relative',
                borderRadius: '16px',
                overflow: 'hidden',
                border: '2px solid #D4AF37',
                background: '#000',
                marginBottom: '1rem',
                aspectRatio: '4 / 3',
              }}
            >
              <video
                ref={videoRef}
                muted
                playsInline
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: '18%',
                  border: '2px dashed rgba(245, 230, 184, 0.85)',
                  borderRadius: '16px',
                  boxShadow: '0 0 0 999px rgba(0, 0, 0, 0.32)',
                  pointerEvents: 'none',
                }}
              />
            </div>
          )}
          <canvas ref={canvasRef} style={{ display: 'none' }} />

          {/* Manual Search Form */}
          <form onSubmit={handleManualSearch} style={{ display: 'flex', gap: '0.5rem' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search
                size={16}
                color="#D4AF37"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="បញ្ចូល KMW-1001 ឈ្មោះ ឬលេខទូរស័ព្ទ..."
                className="cms-input"
                style={{ paddingLeft: '2.35rem' }}
              />
            </div>
            <button type="submit" className="cms-btn cms-btn--outline">
              ស្វែងរក
            </button>
          </form>

          {searchResults.length > 1 && (
            <div style={{ marginTop: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <div style={{ fontSize: '0.8rem', color: '#CFE088' }}>លទ្ធផលស្វែងរក (ចុចជ្រើសរើស)៖</div>
              {searchResults.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => selectGuestForVerification(g)}
                  style={{
                    padding: '0.65rem 0.85rem',
                    borderRadius: '12px',
                    background: 'rgba(20, 26, 6, 0.65)',
                    border: '1px solid rgba(212, 175, 55, 0.3)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    textAlign: 'left',
                    color: '#FFFDF9',
                  }}
                >
                  <span>
                    <strong>{g.fullName}</strong>{' '}
                    <span style={{ fontSize: '0.78rem', color: '#CFE088' }}>({g.guestCode})</span>
                  </span>
                  <span className={`cms-badge ${g.checkedIn ? 'cms-badge--attending' : 'cms-badge--pending'}`}>
                    {g.checkedIn ? 'បាន Check-in' : `${g.invitedCount} នាក់`}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Right: Scanned Guest Details & Arrival Confirmation */}
        <section className="cms-card">
          <h2 className="kh-serif" style={{ fontSize: '1.05rem', color: 'var(--gold-light)', fontWeight: 700, marginBottom: '0.9rem' }}>
            ២. ព័ត៌មានភ្ញៀវ និងការបញ្ជាក់វត្តមាន
          </h2>

          {statusFeedback && (
            <div
              style={{
                padding: '0.85rem 1rem',
                borderRadius: '14px',
                marginBottom: '1rem',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.6rem',
                background:
                  statusFeedback.type === 'success'
                    ? 'rgba(16, 185, 129, 0.18)'
                    : statusFeedback.type === 'duplicate'
                      ? 'rgba(245, 158, 11, 0.18)'
                      : 'rgba(239, 68, 68, 0.18)',
                border:
                  statusFeedback.type === 'success'
                    ? '1px solid rgba(52, 211, 153, 0.5)'
                    : statusFeedback.type === 'duplicate'
                      ? '1px solid rgba(251, 191, 36, 0.55)'
                      : '1px solid rgba(248, 113, 113, 0.5)',
                color:
                  statusFeedback.type === 'success'
                    ? '#A7F3D0'
                    : statusFeedback.type === 'duplicate'
                      ? '#FDE68A'
                      : '#FECACA',
                fontSize: '0.88rem',
              }}
            >
              {statusFeedback.type === 'success' ? (
                <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              ) : (
                <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              )}
              <span>{statusFeedback.text}</span>
            </div>
          )}

          {!selectedGuest ? (
            <div style={{ padding: '2.2rem 1rem', textAlign: 'center', color: 'rgba(247, 250, 238, 0.65)' }}>
              <Users size={30} color="#D4AF37" style={{ margin: '0 auto 0.6rem', opacity: 0.7 }} />
              <p style={{ fontSize: '0.9rem' }}>
                សូមស្កេនកូដ QR របស់ភ្ញៀវ ឬស្វែងរកឈ្មោះនៅខាងឆ្វេង ដើម្បីបង្ហាញព័ត៌មានលម្អិត។
              </p>
            </div>
          ) : (
            <div
              style={{
                padding: '1.15rem',
                borderRadius: '16px',
                background: 'rgba(20, 26, 6, 0.62)',
                border: '1px solid rgba(212, 175, 55, 0.42)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                <div>
                  <code style={{ color: '#CFE088', fontWeight: 700, fontSize: '0.84rem' }}>
                    {selectedGuest.guestCode}
                  </code>
                  <h3 className="kh-serif" style={{ fontSize: '1.22rem', color: '#FFFDF9', fontWeight: 700, marginTop: '0.15rem' }}>
                    {selectedGuest.fullName}
                  </h3>
                </div>
                <span className={`cms-badge ${selectedGuest.checkedIn ? 'cms-badge--attending' : 'cms-badge--pending'}`}>
                  {selectedGuest.checkedIn ? 'បាន Check-in រួច' : 'រង់ចាំ Check-in'}
                </span>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: '0.65rem',
                  marginTop: '1rem',
                  paddingTop: '0.9rem',
                  borderTop: '1px solid rgba(212, 175, 55, 0.2)',
                  fontSize: '0.86rem',
                }}
              >
                <div>
                  <span style={{ color: 'rgba(245, 230, 184, 0.7)' }}>ក្រុមភ្ញៀវ៖</span>{' '}
                  <strong>{selectedGuest.groupNameKm}</strong>
                </div>
                <div>
                  <span style={{ color: 'rgba(245, 230, 184, 0.7)' }}>ទូរស័ព្ទ៖</span>{' '}
                  <strong>{selectedGuest.phone || '—'}</strong>
                </div>
                <div>
                  <span style={{ color: 'rgba(245, 230, 184, 0.7)' }}>ចំនួនអញ្ជើញ៖</span>{' '}
                  <strong>{selectedGuest.invitedCount} នាក់</strong>
                </div>
                <div>
                  <span style={{ color: 'rgba(245, 230, 184, 0.7)' }}>RSVP៖</span>{' '}
                  <strong>
                    {selectedGuest.attendanceStatus === 'attending'
                      ? `ចូលរួម (${selectedGuest.confirmedCount || selectedGuest.invitedCount})`
                      : selectedGuest.attendanceStatus === 'not_attending'
                        ? 'មិនអាចចូលរួម'
                        : 'មិនទាន់ឆ្លើយតប'}
                  </strong>
                </div>
              </div>

              {selectedGuest.notes && (
                <div
                  style={{
                    marginTop: '0.8rem',
                    padding: '0.6rem 0.85rem',
                    borderRadius: '10px',
                    background: 'rgba(212, 175, 55, 0.12)',
                    fontSize: '0.84rem',
                    color: 'var(--gold-light)',
                  }}
                >
                  ចំណាំ៖ {selectedGuest.notes}
                </div>
              )}

              {selectedGuest.checkedIn ? (
                <div style={{ marginTop: '1.1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.6rem' }}>
                  <span style={{ fontSize: '0.84rem', color: '#A7F3D0' }}>
                    មកដល់៖ {formatDateTimeKm(selectedGuest.checkedInAt)} ({selectedGuest.checkedInCount} នាក់)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleUndoCheckin(selectedGuest.id)}
                    className="cms-btn cms-btn--danger"
                    style={{ fontSize: '0.78rem', padding: '0.4rem 0.8rem', minHeight: '34px' }}
                  >
                    <RotateCcw size={14} />
                    <span>បោះបង់ Check-in វិញ</span>
                  </button>
                </div>
              ) : (
                <div style={{ marginTop: '1.15rem' }}>
                  <label htmlFor="arrived-count" className="cms-label">
                    ចំនួនភ្ញៀវមកដល់ជាក់ស្ដែង
                  </label>
                  <div style={{ display: 'flex', gap: '0.65rem' }}>
                    <input
                      id="arrived-count"
                      type="number"
                      min={1}
                      max={30}
                      value={arrivedCount}
                      onChange={(e) => setArrivedCount(e.target.value)}
                      className="cms-input"
                      style={{ maxWidth: '110px' }}
                    />
                    <button
                      type="button"
                      disabled={submittingCheckin}
                      onClick={handleConfirmArrival}
                      className="cms-btn cms-btn--gold"
                      style={{ flex: 1 }}
                    >
                      {submittingCheckin ? (
                        <Loader2 size={17} className="animate-spin-slow" />
                      ) : (
                        <CheckCircle2 size={18} />
                      )}
                      <span>បញ្ជាក់ការមកដល់ (Confirm Check-in)</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Checked-in Guests Log Table */}
      <div className="cms-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '1.1rem 1.3rem', borderBottom: '1px solid rgba(212, 175, 55, 0.24)' }}>
          <h2 className="kh-serif" style={{ fontSize: '1.05rem', color: 'var(--gold-light)', fontWeight: 700 }}>
            បញ្ជីភ្ញៀវដែលបានមកដល់រួច ({checkins.length} ធៀប)
          </h2>
        </div>

        {loadingList ? (
          <div style={{ padding: '2.5rem 1rem', textAlign: 'center' }}>
            <Loader2 size={22} color="#D4AF37" className="animate-spin-slow" style={{ margin: '0 auto' }} />
          </div>
        ) : checkins.length === 0 ? (
          <div style={{ padding: '2.5rem 1rem', textAlign: 'center', color: 'rgba(247, 250, 238, 0.65)' }}>
            មិនទាន់មានភ្ញៀវ Check-in នៅឡើយទេ។
          </div>
        ) : (
          <div className="cms-table-wrap" style={{ border: 'none', borderRadius: 0 }}>
            <table className="cms-table">
              <thead>
                <tr>
                  <th>លេខកូដ</th>
                  <th>ឈ្មោះភ្ញៀវកិត្តិយស</th>
                  <th>ក្រុមភ្ញៀវ</th>
                  <th>ចំនួនមកដល់</th>
                  <th>កំណត់ចំណាំ</th>
                  <th>ម៉ោង Check-in</th>
                  <th style={{ textAlign: 'right' }}>សកម្មភាព</th>
                </tr>
              </thead>
              <tbody>
                {checkins.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <code style={{ color: '#CFE088', fontWeight: 700 }}>{c.guestCode}</code>
                    </td>
                    <td style={{ fontWeight: 600, color: '#FFFDF9' }}>{c.fullName}</td>
                    <td>{c.groupNameKm}</td>
                    <td>
                      <span className="cms-badge cms-badge--attending">
                        {c.checkedInCount} / {c.invitedCount} នាក់
                      </span>
                    </td>
                    <td>{c.notes || '—'}</td>
                    <td style={{ fontSize: '0.82rem', color: '#CFE088' }}>
                      {formatDateTimeKm(c.checkedInAt)}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => handleUndoCheckin(c.guestId)}
                        className="cms-icon-btn"
                        title="បោះបង់ការ Check-in"
                      >
                        <RotateCcw size={14} />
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
