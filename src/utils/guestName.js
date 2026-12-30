const khmerDigits = '០១២៣៤៥៦៧៨៩';

export function formatGuestName(name) {
  // Use the preceding letter's script, or the first letter for leading digits.
  // The riel sign (៛) is a currency symbol, so it never changes the script.
  let khmer = /\p{Script=Khmer}/u.test(name.match(/\p{L}/u)?.[0] ?? '');
  return name.replace(/\p{L}|\d/gu, (char) => {
    if (/\d/.test(char)) return khmer ? khmerDigits[char] : char;
    khmer = /\p{Script=Khmer}/u.test(char);
    return char;
  });
}
