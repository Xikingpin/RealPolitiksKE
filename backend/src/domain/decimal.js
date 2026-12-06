// Decimal-safe parsing for monetary strings (no floating-point scaling).
// Blank / unparseable input is MISSING (null), never zero.

const clean = (v) => (v === null || v === undefined ? '' : String(v).trim().replace(/,/g, ''));

/** Multiply a decimal string by 10^power exactly using string arithmetic. Returns a Number or null. */
export function scaleDecimal(value, power = 0) {
  const s = clean(value);
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  const neg = s.startsWith('-');
  const [int, frac = ''] = s.replace('-', '').split('.');
  let digits;
  if (frac.length <= power) digits = `${int}${frac.padEnd(power, '0')}`;
  else digits = `${int}${frac.slice(0, power)}.${frac.slice(power)}`;
  const n = Number(digits.replace(/^0+(?=\d)/, ''));
  if (!Number.isFinite(n)) return null;
  return neg ? -n : n;
}

/** "KES million" string -> KES (exact). */
export const kesMillionToKes = (v) => scaleDecimal(v, 6);

/** Plain KES string (commas allowed) -> number. */
export const parseKes = (v) => scaleDecimal(v, 0);

/** Percent / count string -> number (no scaling). */
export const parseNumber = (v) => scaleDecimal(v, 0);
