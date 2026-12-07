import { useState } from 'react';
import { AlertTriangle, CheckCircle2, FileSpreadsheet, Loader2, Upload, X } from 'lucide-react';
import { importAdminGuests } from '../../services/apiClient';
import {
  downloadSampleImportTemplate,
  parseSpreadsheetGuestFile,
} from '../../utils/spreadsheetUtils';

export function GuestImportModal({ isOpen, onClose, onImported }) {
  const [parsedRows, setParsedRows] = useState([]);
  const [fileName, setFileName] = useState('');
  const [previewResult, setPreviewResult] = useState(null);
  const [skipDuplicates, setSkipDuplicates] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const resetState = () => {
    setParsedRows([]);
    setFileName('');
    setPreviewResult(null);
    setError('');
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError('');
    setFileName(file.name);
    try {
      const rows = await parseSpreadsheetGuestFile(file);
      if (rows.length === 0) {
        setError('ឯកសារមិនមានទិន្នន័យ ឬក្បាលតារាងមិនត្រឹមត្រូវ។ សូមទាញយកគំរូ Excel ជាមុនសិន។');
        setParsedRows([]);
        setPreviewResult(null);
        return;
      }
      setParsedRows(rows);
      const preview = await importAdminGuests({
        rows,
        dryRun: true,
        skipDuplicates: true,
      });
      setPreviewResult(preview);
    } catch (err) {
      setError(err.message || 'មានបញ្ហាក្នុងការអានឯកសារ CSV/Excel។');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmImport = async () => {
    if (parsedRows.length === 0) return;
    setLoading(true);
    setError('');
    try {
      const res = await importAdminGuests({
        rows: parsedRows,
        dryRun: false,
        skipDuplicates,
      });
      onImported(res);
      handleClose();
    } catch (err) {
      setError(err.message || 'មិនអាចនាំចូលបញ្ជីភ្ញៀវបានទេ។');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cms-modal-backdrop" role="dialog" aria-modal="true">
      <div className="cms-modal" style={{ maxWidth: '640px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1rem',
          }}
        >
          <h2 className="kh-display" style={{ fontSize: '1.18rem', color: 'var(--gold-light)' }}>
            នាំចូលបញ្ជីភ្ញៀវពី CSV ឬ Excel
          </h2>
          <button type="button" onClick={handleClose} className="cms-icon-btn" aria-label="បិទ">
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            padding: '1rem',
            borderRadius: '14px',
            background: 'rgba(20, 26, 6, 0.55)',
            border: '1px dashed rgba(212, 175, 55, 0.55)',
            marginBottom: '1rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <div style={{ fontSize: '0.84rem', color: 'rgba(247, 250, 238, 0.9)' }}>
            គាំទ្រឯកសារ <strong>.xlsx, .xls, .csv</strong> ព្រមទាំងពិនិត្យទិន្នន័យ និងភ្ញៀវជាន់គ្នាស្វ័យប្រវត្តិ។
          </div>
          <button
            type="button"
            onClick={downloadSampleImportTemplate}
            className="cms-btn cms-btn--outline"
            style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem', minHeight: '34px' }}
          >
            <FileSpreadsheet size={15} />
            <span>ទាញយកឯកសារគំរូ (.xlsx)</span>
          </button>
        </div>

        <label
          htmlFor="guest-file-upload"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.6rem 1rem',
            borderRadius: '16px',
            background: 'rgba(168, 197, 53, 0.08)',
            border: '1.5px solid rgba(212, 175, 55, 0.4)',
            cursor: 'pointer',
            marginBottom: '1rem',
          }}
        >
          <Upload size={26} color="#D4AF37" />
          <span style={{ marginTop: '0.5rem', fontWeight: 600, color: 'var(--gold-light)' }}>
            {fileName ? `បានជ្រើសរើស៖ ${fileName}` : 'ចុចជ្រើសរើសឯកសារ CSV ឬ Excel'}
          </span>
          <input
            id="guest-file-upload"
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
        </label>

        {loading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: '#CFE088' }}>
            <Loader2 size={18} className="animate-spin-slow" />
            <span>កំពុងត្រួតពិនិត្យទិន្នន័យ...</span>
          </div>
        )}

        {error && (
          <p style={{ color: '#FCA5A5', fontSize: '0.85rem', marginBottom: '1rem' }}>{error}</p>
        )}

        {previewResult && (
          <div style={{ marginBottom: '1.1rem' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: '0.65rem',
                marginBottom: '0.85rem',
              }}
            >
              <div
                style={{
                  padding: '0.75rem',
                  borderRadius: '12px',
                  background: 'rgba(16, 185, 129, 0.16)',
                  border: '1px solid rgba(52, 211, 153, 0.4)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#A7F3D0' }}>
                  {previewResult.validCount}
                </div>
                <div style={{ fontSize: '0.78rem' }}>ទិន្នន័យត្រឹមត្រូវ</div>
              </div>

              <div
                style={{
                  padding: '0.75rem',
                  borderRadius: '12px',
                  background: 'rgba(245, 158, 11, 0.16)',
                  border: '1px solid rgba(251, 191, 36, 0.4)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#FDE68A' }}>
                  {previewResult.duplicateCount}
                </div>
                <div style={{ fontSize: '0.78rem' }}>ទិន្នន័យជាន់គ្នា</div>
              </div>

              <div
                style={{
                  padding: '0.75rem',
                  borderRadius: '12px',
                  background: 'rgba(239, 68, 68, 0.16)',
                  border: '1px solid rgba(248, 113, 113, 0.4)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#FECACA' }}>
                  {previewResult.invalidCount}
                </div>
                <div style={{ fontSize: '0.78rem' }}>ទិន្នន័យមិនត្រឹមត្រូវ</div>
              </div>
            </div>

            {previewResult.duplicateRows?.length > 0 && (
              <div
                style={{
                  padding: '0.75rem 0.9rem',
                  borderRadius: '12px',
                  background: 'rgba(245, 158, 11, 0.1)',
                  border: '1px solid rgba(251, 191, 36, 0.35)',
                  marginBottom: '0.75rem',
                  maxHeight: '130px',
                  overflowY: 'auto',
                  fontSize: '0.8rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#FDE68A', fontWeight: 600, marginBottom: '0.35rem' }}>
                  <AlertTriangle size={14} />
                  <span>រកឃើញទិន្នន័យភ្ញៀវជាន់គ្នា៖</span>
                </div>
                {previewResult.duplicateRows.map((d, i) => (
                  <div key={`${d.rowNumber}-${i}`} style={{ color: 'rgba(255, 253, 249, 0.88)' }}>
                    • ជួរទី {d.rowNumber}: {d.fullName} — {d.reason}
                  </div>
                ))}

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginTop: '0.55rem', cursor: 'pointer', color: '#FDE68A' }}>
                  <input
                    type="checkbox"
                    checked={skipDuplicates}
                    onChange={(e) => setSkipDuplicates(e.target.checked)}
                  />
                  <span>រំលងទិន្នន័យដែលជាន់គ្នាដោយស្វ័យប្រវត្តិ (ណែនាំ)</span>
                </label>
              </div>
            )}

            {previewResult.invalidRows?.length > 0 && (
              <div
                style={{
                  padding: '0.75rem 0.9rem',
                  borderRadius: '12px',
                  background: 'rgba(239, 68, 68, 0.12)',
                  border: '1px solid rgba(248, 113, 113, 0.35)',
                  maxHeight: '120px',
                  overflowY: 'auto',
                  fontSize: '0.8rem',
                  color: '#FECACA',
                }}
              >
                {previewResult.invalidRows.map((inv, i) => (
                  <div key={`${inv.rowNumber}-${i}`}>
                    • ជួរទី {inv.rowNumber}: {inv.reason}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
          <button type="button" onClick={handleClose} className="cms-btn cms-btn--outline">
            បិទ
          </button>
          <button
            type="button"
            disabled={
              loading ||
              !previewResult ||
              (previewResult.validCount === 0 && (skipDuplicates || previewResult.duplicateCount === 0))
            }
            onClick={handleConfirmImport}
            className="cms-btn cms-btn--gold"
          >
            <CheckCircle2 size={16} />
            <span>បញ្ជាក់ការនាំចូលភ្ញៀវ</span>
          </button>
        </div>
      </div>
    </div>
  );
}
