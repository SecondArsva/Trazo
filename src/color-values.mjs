export function clampChannel(value) {
  const number = Number(value);
  return Math.min(255, Math.max(0, Math.round(Number.isFinite(number) ? number : 0)));
}
export function rgbToHex({r, g, b}) {
  return '#' + [r, g, b].map(value => clampChannel(value).toString(16).padStart(2, '0')).join('');
}
export function parseHexColor(value) {
  if (typeof value !== 'string') return null;
  const match = /^#([\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i.exec(value.trim());
  if (!match) return null;
  let digits = match[1].toLowerCase();
  if (digits.length < 5) digits = [...digits].map(digit => digit + digit).join('');
  return { hex: '#' + digits.slice(0,6), alpha: digits.slice(6), rgb: {
    r:parseInt(digits.slice(0,2),16),g:parseInt(digits.slice(2,4),16),b:parseInt(digits.slice(4,6),16),
  }};
}
