// Pure functions (no database) so they are easy to test.

const DEFAULTS = {
  focusMinutes: 25, shortMinutes: 5, longMinutes: 15,
  autoStartBreaks: true, soundOn: true, remindersOn: true, browserNotify: false,
};

const LENGTHS = {                       // name: [min, max, label used in the error message]
  focusMinutes: [1, 120, 'Focus length'],
  shortMinutes: [1, 60, 'Short break'],
  longMinutes:  [1, 60, 'Long break'],
};
const SWITCHES = ['autoStartBreaks', 'soundOn', 'remindersOn', 'browserNotify'];

// Saved settings plus defaults for anything missing (older accounts have no settings yet).
function withDefaults(saved) {
  const out = { ...DEFAULTS };
  for (const k of Object.keys(DEFAULTS)) if (saved && saved[k] !== undefined && saved[k] !== null) out[k] = saved[k];
  return out;
}

// Check what the browser sent. Returns { value } when fine, or { error } with a message to show.
function validateSettings(body) {
  const out = {};
  for (const [k, [min, max, label]] of Object.entries(LENGTHS)) {
    const n = body[k];
    if (typeof n !== 'number' || !Number.isInteger(n) || n < min || n > max)
      return { error: label + ' must be a whole number from ' + min + ' to ' + max + ' minutes.' };
    out[k] = n;
  }
  for (const k of SWITCHES) {
    if (typeof body[k] !== 'boolean') return { error: 'Invalid setting: ' + k + '.' };
    out[k] = body[k];
  }
  return { value: out };
}

module.exports = { DEFAULTS, withDefaults, validateSettings };