import * as XLSX from 'xlsx';
import { buildGuestInvitationUrl } from './qrUtils';

const HEADER_ALIASES = {
  guestCode: ['guest id', 'guest_id', 'guestcode', 'code', 'id', 'លេខកូដ', 'លេខកូដភ្ញៀវ'],
  fullName: ['guest name', 'full name', 'fullname', 'name', 'ឈ្មោះ', 'ឈ្មោះភ្ញៀវ', 'ឈ្មោះភ្ញៀវកិត្តិយស'],
  phone: ['phone', 'phone number', 'mobile', 'tel', 'លេខទូរស័ព្ទ', 'ទូរស័ព្ទ'],
  group: ['guest group', 'group', 'category', 'ក្រុម', 'ក្រុមភ្ញៀវ'],
  invitedCount: ['number of guests', 'guests', 'invited count', 'count', 'pax', 'ចំនួនភ្ញៀវ', 'ចំនួនមនុស្ស'],
  invitationStatus: ['invitation status', 'invite status', 'status', 'ស្ថានភាពធៀប', 'ស្ថានភាពអញ្ជើញ'],
  attendanceStatus: ['attendance status', 'rsvp', 'attendance', 'ស្ថានភាពចូលរួម'],
  notes: ['notes', 'note', 'remark', 'remarks', 'កំណត់ចំណាំ', 'ចំណាំ'],
};

function matchFieldKey(rawHeader = '') {
  const normalized = String(rawHeader).trim().toLowerCase();
  for (const [field, aliases] of Object.entries(HEADER_ALIASES)) {
    if (aliases.some((alias) => alias.toLowerCase() === normalized)) {
      return field;
    }
  }
  return null;
}

function normalizeStatusValue(val = '') {
  const v = String(val).trim().toLowerCase();
  if (v === 'sent' || v.includes('ផ្ញើរួច') || v === 'បានផ្ញើធៀបរួច') return 'sent';
  return 'pending';
}

function normalizeAttendanceValue(val = '') {
  const v = String(val).trim().toLowerCase();
  if (v === 'attending' || v === 'ចូលរួម') return 'attending';
  if (v === 'not_attending' || v === 'declining' || v.includes('មិនអាច')) return 'not_attending';
  return 'pending';
}

export async function parseSpreadsheetGuestFile(file) {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) return [];

  const sheet = workbook.Sheets[firstSheetName];
  const rawObjects = XLSX.utils.sheet_to_json(sheet, { defval: '' });

  return rawObjects
    .map((row) => {
      const mapped = {};
      for (const [header, value] of Object.entries(row)) {
        const key = matchFieldKey(header);
        if (key) {
          mapped[key] = value;
        }
      }
      return {
        guestCode: String(mapped.guestCode ?? '').trim(),
        fullName: String(mapped.fullName ?? '').trim(),
        phone: String(mapped.phone ?? '').trim(),
        group: String(mapped.group ?? 'Friends').trim(),
        invitedCount:
          mapped.invitedCount !== undefined && String(mapped.invitedCount).trim() !== ''
            ? Number(mapped.invitedCount)
            : 2,
        invitationStatus: normalizeStatusValue(mapped.invitationStatus),
        attendanceStatus: normalizeAttendanceValue(mapped.attendanceStatus),
        notes: String(mapped.notes ?? '').trim(),
      };
    })
    .filter((r) => r.fullName || r.phone || r.guestCode);
}

function formatGuestsForExport(guests) {
  return guests.map((g) => ({
    'លេខកូដភ្ញៀវ (Guest ID)': g.guestCode,
    'ឈ្មោះភ្ញៀវកិត្តិយស (Guest Name)': g.fullName,
    'លេខទូរស័ព្ទ (Phone Number)': g.phone || '',
    'ក្រុមភ្ញៀវ (Guest Group)': g.groupNameKm,
    'ចំនួនភ្ញៀវ (Number of Guests)': g.invitedCount,
    'ស្ថានភាពធៀប (Invitation Status)':
      g.invitationStatus === 'sent' ? 'បានផ្ញើធៀបរួច (Sent)' : 'មិនទាន់អញ្ជើញ (Pending)',
    'ស្ថានភាពចូលរួម (Attendance Status)':
      g.attendanceStatus === 'attending'
        ? 'ចូលរួម (Attending)'
        : g.attendanceStatus === 'not_attending'
          ? 'មិនអាចចូលរួម (Not Attending)'
          : 'មិនទាន់ឆ្លើយតប (Pending)',
    'វត្តមានថ្ងៃការ (Checked-in)': g.checkedIn ? `មកដល់ (${g.checkedInCount} នាក់)` : 'មិនទាន់មកដល់',
    'កំណត់ចំណាំ (Notes)': g.notes || '',
    'តំណភ្ជាប់ធៀប (Invitation Link)': buildGuestInvitationUrl(g.guestCode),
    'ថ្ងៃបង្កើត (Created Date)': g.createdAt ? new Date(g.createdAt).toLocaleDateString('km-KH') : '',
  }));
}

export function exportGuestsToExcel(guests, filename = 'Royal-Wedding-Guests.xlsx') {
  const rows = formatGuestsForExport(guests);
  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet['!cols'] = [
    { wch: 16 },
    { wch: 30 },
    { wch: 16 },
    { wch: 22 },
    { wch: 14 },
    { wch: 22 },
    { wch: 24 },
    { wch: 20 },
    { wch: 26 },
    { wch: 42 },
    { wch: 16 },
  ];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Guests');
  XLSX.writeFile(workbook, filename);
}

export function exportGuestsToCsv(guests, filename = 'Royal-Wedding-Guests.csv') {
  const rows = formatGuestsForExport(guests);
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const csvContent = XLSX.utils.sheet_to_csv(worksheet);
  // Prepend UTF-8 BOM so Khmer script opens cleanly in Microsoft Excel
  const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadSampleImportTemplate() {
  const sampleRows = [
    {
      'Guest Name': 'លោក ចាន់ សុភ័ក្រ និង ភរិយា',
      'Phone Number': '012 345 678',
      'Guest Group': "Groom's Family",
      'Number of Guests': 2,
      'Invitation Status': 'Pending',
      Notes: 'តុជួរមុខ',
    },
    {
      'Guest Name': 'កញ្ញា សុខ ម៉ាលីស',
      'Phone Number': '098 765 432',
      'Guest Group': 'Friends',
      'Number of Guests': 1,
      'Invitation Status': 'Sent',
      Notes: 'មិត្តភក្តិវិទ្យាល័យ',
    },
  ];
  const ws = XLSX.utils.json_to_sheet(sampleRows);
  ws['!cols'] = [{ wch: 30 }, { wch: 16 }, { wch: 20 }, { wch: 18 }, { wch: 18 }, { wch: 24 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Template');
  XLSX.writeFile(wb, 'Wedding-Guest-Import-Template.xlsx');
}
