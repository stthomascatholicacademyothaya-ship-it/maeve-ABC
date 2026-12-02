import { ALPHABET, DIGITS, STORAGE_KEY, PROGRESS_VERSION, BACKUP_APP_ID } from "./constants.js";
import { toast } from "./dom.js";

const DEFAULT_SETTINGS = Object.freeze({ effects: true, voice: true, guide: true });
const validOf = allowed => list => (Array.isArray(list) ? [...new Set(list.filter(x => allowed.includes(x)))] : []);
const validLetters = validOf(ALPHABET), validDigits = validOf(DIGITS);

/** Build a fresh progress object. Always new arrays, never shared references. */
export const createProgress = (settings = DEFAULT_SETTINGS) => ({
  version: PROGRESS_VERSION,
  done: [],
  numbers: [],
  countries: [],
  stars: 0,
  settings: { ...DEFAULT_SETTINGS, ...settings },
});

/** Validate and normalise any stored or imported object. */
export function normalise(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const settings = {};
  for (const key of Object.keys(DEFAULT_SETTINGS)) settings[key] = typeof src.settings?.[key] === "boolean" ? src.settings[key] : DEFAULT_SETTINGS[key];
  return {
    version: PROGRESS_VERSION,
    done: validLetters(src.done),
    numbers: validDigits(src.numbers),
    countries: validLetters(src.countries),
    stars: Math.max(0, Math.floor(Number(src.stars)) || 0),
    settings,
  };
}

function load() {
  try { return normalise(JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}")); }
  catch { return createProgress(); }
}

export const progress = load();
const listeners = new Set();

/** Subscribe to progress changes. Returns an unsubscribe function. */
export function onProgressChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

export function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); }
  catch { toast("This browser could not save progress. Check device storage settings."); }
  listeners.forEach(fn => fn(progress));
}

function replaceProgress(next) {
  progress.done = next.done;
  progress.numbers = next.numbers;
  progress.countries = next.countries;
  progress.stars = next.stars;
  progress.settings = next.settings;
}

export const hasDone = letter => progress.done.includes(letter);
export const hasNumber = digit => progress.numbers.includes(digit);
export const hasCountry = letter => progress.countries.includes(letter);

export function addStars(n) { progress.stars += n; save(); }
export function markLetterDone(letter, stars) {
  if (hasDone(letter)) return false;
  progress.done.push(letter);
  progress.stars += stars;
  save();
  return true;
}
export function markNumberDone(digit, stars) {
  if (hasNumber(digit)) return false;
  progress.numbers.push(digit);
  progress.stars += stars;
  save();
  return true;
}
export function markCountrySeen(letter) {
  if (hasCountry(letter)) return false;
  progress.countries.push(letter);
  save();
  return true;
}
export function setSetting(key, value) { progress.settings[key] = value; save(); }
export function reset() { replaceProgress(createProgress(progress.settings)); save(); }

export function exportBackup() {
  return JSON.stringify({ app: BACKUP_APP_ID, version: PROGRESS_VERSION, progress }, null, 2);
}

/** Merge a backup into current progress (never erases). Throws on invalid files. */
export function importBackup(text) {
  const data = JSON.parse(text);
  if (data?.app !== BACKUP_APP_ID || !data.progress || !Array.isArray(data.progress.done) || !Array.isArray(data.progress.countries)) {
    throw new Error("This is not a Maeve ABC backup");
  }
  const incoming = normalise(data.progress);
  progress.done = [...new Set([...progress.done, ...incoming.done])];
  progress.numbers = [...new Set([...progress.numbers, ...incoming.numbers])];
  progress.countries = [...new Set([...progress.countries, ...incoming.countries])];
  progress.stars = Math.max(progress.stars, incoming.stars);
  save();
}
