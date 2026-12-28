function deviceType(ua, tablet) {
  if (tablet || /iPad|Tablet|Kindle|Silk\/|Android(?!.*Mobile)/i.test(ua)) return 'tablet';
  if (/iPhone|iPod|Mobile|Windows Phone/i.test(ua)) return 'phone';
  if (/Windows|Macintosh|Linux|CrOS/i.test(ua)) return 'desktop';
  return 'other';
}

function androidModel(value) {
  if (typeof value !== 'string' || value.length > 48) return null;
  const model = value.trim().replace(/ +/g, ' ');
  if (!/^[\p{L}\d][\p{L}\d ._+-]{1,47}$/u.test(model)
    || /^(?:Mobile|Tablet|Android|wv|[a-z]{2}[-_][a-z]{2})$/i.test(model)) return null;
  if (/^(SM|GT|SCH|SGH)-[A-Z0-9]/i.test(model)) return 'Samsung ' + model;
  if (/^Pixel(?: |$)/i.test(model)) return 'Google ' + model;
  return model;
}

function version(value) {
  return typeof value === 'string' && /^[1-9]\d?(?:\.\d{1,3}){0,2}$/.test(value) ? value : null;
}

// Keep only the model and OS reported by the browser. No raw headers or identifiers.
export function getDeviceInfo(ua, tablet, hints) {
  const type = deviceType(ua, tablet);
  if (/\bAndroid\b/i.test(ua)) {
    const android = ua.match(/\bAndroid\s+([\d.]+)(?:;\s*(?:[a-z]{2}[-_][a-z]{2};\s*)?([^;)]+))?/i);
    const reported = android?.[2]?.split(/\s+Build\//i)[0].trim();
    // Chromium replaces both the Android version and device with "Android 10; K".
    const reduced = android?.[1] === '10' && reported === 'K';
    const model = androidModel(hints?.model) || androidModel(reported);
    const release = version(hints?.platformVersion)?.replace(/\.0\.0$/, '')
      || (reduced ? null : version(android?.[1]));
    return { type, model, os: release ? 'Android ' + release : 'Android' };
  }

  const ipad = /iPad/i.test(ua) || (tablet && /Macintosh/i.test(ua));
  if (ipad || /iPhone|iPod/i.test(ua)) {
    const family = ipad ? 'iPad' : /iPod/i.test(ua) ? 'iPod' : 'iPhone';
    // Some in-app browsers include a hardware model code. Safari usually reports only the family.
    const model = ua.match(/\b(?:iPhone|iPad|iPod)\d{1,2},\d{1,2}\b/)?.[0] || family;
    // Safari 26+ freezes the OS field at 18_6. Version/ is the browser version.
    const safariMajor = Number(ua.match(/\bVersion\/(\d+)\b/i)?.[1]);
    const release = safariMajor >= 26 ? null
      : version(ua.match(/\bOS ([\d_.]+) like Mac OS X/i)?.[1].replaceAll('_', '.'));
    const os = ipad ? 'iPadOS' : 'iOS';
    return { type, model, os: release ? os + ' ' + release : os };
  }

  return { type, model: null, os: null };
}
