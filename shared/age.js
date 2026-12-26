// Age rules, by the WIB (UTC+7) calendar date. birthDate is YYYY-MM-DD.

const WIB_OFFSET = 7 * 60 * 60 * 1000;
// Older than anyone alive: a mistyped year such as 1800 or 0199 is a wrong date, not a resident.
const MAX_AGE = 120;

// [year, month, day], or null when the text is not a real date.
function parseDate(text) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return null;
  const [y, m, d] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const real = date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
  return real ? [y, m, d] : null;
}

export function ageOn(birthDate, nowMs) {
  const [y, m, d] = parseDate(birthDate);
  const today = new Date(nowMs + WIB_OFFSET);
  const month = today.getUTCMonth() + 1;
  const hadBirthday = month > m || (month === m && today.getUTCDate() >= d);
  return today.getUTCFullYear() - y - (hadBirthday ? 0 : 1);
}

export function ageProblem(birthDate, nowMs, minAge) {
  const today = new Date(nowMs + WIB_OFFSET).toISOString().slice(0, 10);
  if (!parseDate(birthDate) || birthDate > today) return 'birth_invalid';
  const age = ageOn(birthDate, nowMs);
  if (age > MAX_AGE) return 'birth_invalid';
  return age < minAge ? 'under_age' : null;
}
