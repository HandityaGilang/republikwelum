// Display-name rules. nameKey() is the value two names are compared by.

const BLOCKLIST = ['admin', 'welum', 'bapak negara', 'dimas frekuensi', 'rara rasa', 'ki padi', 'nila jepret'];
// Latin letters only: a Cyrillic or Greek look-alike must not pass as a different "Budi".
const ALLOWED = /^[\p{Script=Latin}0-9 ._]+$/u;

// Only space separators collapse, so a tab or newline inside a name stays and is refused.
export function cleanName(raw) {
  return raw.normalize('NFKC').replace(/\p{Zs}+/gu, ' ').trim();
}

export function nameKey(name) {
  return cleanName(name).toLowerCase();
}

// Without separators or accents, so that "Admin.", "Bapak_Negara" and "Ádmin" are still the reserved names.
const reservedKey = (name) => nameKey(name).normalize('NFD').replace(/[ ._]|\p{M}/gu, '');

export function nameProblem(raw, blocklist = BLOCKLIST) {
  if (typeof raw !== 'string') return 'name_invalid';
  const name = cleanName(raw);
  const length = [...name].length;
  const blocked = blocklist.some((entry) => reservedKey(entry) === reservedKey(name));
  return length >= 2 && length <= 24 && ALLOWED.test(name) && !blocked ? null : 'name_invalid';
}
