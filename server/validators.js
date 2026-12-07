const VALID_INVITATION_STATUSES = new Set(['pending', 'sent']);
const VALID_ATTENDANCE_STATUSES = new Set(['pending', 'attending', 'not_attending']);

export function normalizePhone(phone = '') {
  return String(phone).trim().replace(/\s+/g, ' ');
}

export function normalizePhoneKey(phone = '') {
  return String(phone).replace(/[^\d+]/g, '');
}

export function normalizeNameKey(name = '') {
  return String(name).trim().toLowerCase().replace(/\s+/g, ' ');
}

export function generateGuestCode(numericSeed) {
  const num = Number(numericSeed) || Math.floor(1000 + Math.random() * 9000);
  return `KMW-${String(1000 + num).padStart(4, '0')}`;
}

export function validateGuestInput(body = {}, { partial = false } = {}) {
  const errors = [];
  const cleaned = {};

  if (!partial || body.fullName !== undefined) {
    const fullName = String(body.fullName ?? '').trim();
    if (!fullName) {
      errors.push('សូមបញ្ចូលឈ្មោះភ្ញៀវកិត្តិយស។');
    } else if (fullName.length > 200) {
      errors.push('ឈ្មោះភ្ញៀវមិនអាចលើសពី ២០០ តួអក្សរឡើយ។');
    } else {
      cleaned.fullName = fullName;
    }
  }

  if (!partial || body.phone !== undefined) {
    const phone = normalizePhone(body.phone ?? '');
    if (phone.length > 50) {
      errors.push('លេខទូរស័ព្ទមិនត្រឹមត្រូវ។');
    } else {
      cleaned.phone = phone;
    }
  }

  if (!partial || body.groupSlug !== undefined || body.groupId !== undefined) {
    if (body.groupId !== undefined && body.groupId !== null && body.groupId !== '') {
      const gid = Number(body.groupId);
      if (!Number.isInteger(gid) || gid < 1) {
        errors.push('ក្រុមភ្ញៀវមិនត្រឹមត្រូវ។');
      } else {
        cleaned.groupId = gid;
      }
    } else if (body.groupSlug !== undefined) {
      cleaned.groupSlug = String(body.groupSlug).trim() || 'others';
    } else if (!partial) {
      cleaned.groupSlug = 'friends';
    }
  }

  if (!partial || body.invitedCount !== undefined) {
    const count = Number(body.invitedCount ?? 2);
    if (!Number.isInteger(count) || count < 1 || count > 30) {
      errors.push('ចំនួនភ្ញៀវក្នុងមួយធៀបត្រូវនៅចន្លោះពី ១ ដល់ ៣០ នាក់។');
    } else {
      cleaned.invitedCount = count;
    }
  }

  if (!partial || body.invitationStatus !== undefined) {
    const inv = String(body.invitationStatus ?? 'pending').trim().toLowerCase();
    if (!VALID_INVITATION_STATUSES.has(inv)) {
      errors.push('ស្ថានភាពធៀបអញ្ជើញមិនត្រឹមត្រូវ (pending ឬ sent)។');
    } else {
      cleaned.invitationStatus = inv;
    }
  }

  if (!partial || body.attendanceStatus !== undefined) {
    const att = String(body.attendanceStatus ?? 'pending').trim().toLowerCase();
    if (!VALID_ATTENDANCE_STATUSES.has(att)) {
      errors.push('ស្ថានភាពចូលរួមមិនត្រឹមត្រូវ។');
    } else {
      cleaned.attendanceStatus = att;
    }
  }

  if (!partial || body.confirmedCount !== undefined) {
    const conf = Number(body.confirmedCount ?? 0);
    if (!Number.isInteger(conf) || conf < 0 || conf > 30) {
      errors.push('ចំនួនភ្ញៀវបញ្ជាក់ចូលរួមមិនត្រឹមត្រូវ។');
    } else {
      cleaned.confirmedCount = conf;
    }
  }

  if (!partial || body.notes !== undefined) {
    const notes = String(body.notes ?? '').trim();
    if (notes.length > 1000) {
      errors.push('កំណត់ចំណាំមិនអាចលើសពី ១០០០ តួអក្សរឡើយ។');
    } else {
      cleaned.notes = notes;
    }
  }

  if (body.guestCode !== undefined && String(body.guestCode).trim() !== '') {
    const code = String(body.guestCode)
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '');
    if (code.length < 3 || code.length > 32) {
      errors.push('លេខកូដភ្ញៀវ (Guest ID) ត្រូវមានចន្លោះ ៣ ទៅ ៣២ តួអក្សរ។');
    } else {
      cleaned.guestCode = code;
    }
  }

  return { errors, cleaned };
}

export function validateRsvpInput(body = {}) {
  const errors = [];
  const respondentName = String(body.name ?? body.respondentName ?? '').trim();
  const rawAtt = String(body.attendance ?? '').trim().toLowerCase();
  const attendance = rawAtt === 'declining' ? 'not_attending' : rawAtt;
  const attendeesCount =
    attendance === 'attending' ? Number(body.guests ?? body.attendeesCount ?? 1) : 0;
  const message = String(body.message ?? '').trim();
  const guestCode = body.guestCode ? String(body.guestCode).trim().toUpperCase() : null;

  if (!respondentName) {
    errors.push('សូមមេត្តាបញ្ចូលឈ្មោះរបស់លោកអ្នកជាមុនសិន។');
  } else if (respondentName.length > 200) {
    errors.push('ឈ្មោះមិនអាចលើសពី ២០០ តួអក្សរឡើយ។');
  }

  if (attendance !== 'attending' && attendance !== 'not_attending') {
    errors.push('សូមជ្រើសរើសការចូលរួមរបស់លោកអ្នក។');
  }

  if (attendance === 'attending' && (!Number.isInteger(attendeesCount) || attendeesCount < 1 || attendeesCount > 30)) {
    errors.push('ចំនួនភ្ញៀវចូលរួមត្រូវនៅចន្លោះពី ១ ដល់ ៣០ នាក់។');
  }

  if (message.length > 1000) {
    errors.push('ពាក្យជូនពរមិនអាចលើសពី ១០០០ តួអក្សរឡើយ។');
  }

  return {
    errors,
    cleaned: {
      guestCode,
      respondentName,
      attendance,
      attendeesCount,
      message,
    },
  };
}
