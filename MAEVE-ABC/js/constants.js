export const ALPHABET = Object.freeze("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""));
export const DIGITS = Object.freeze("0123456789".split(""));
export const TILE_COLORS = Object.freeze(["#e89577", "#83b69a", "#a994cb", "#e0ad56", "#78a9c8", "#d58eaa"]);
export const STORAGE_KEY = "maeve-progress";
export const BACKUP_APP_ID = "maeve-abc";
export const PROGRESS_VERSION = 3;
export const STARS = Object.freeze({ letter: 3, number: 3, game: 1 });
export const BADGES = Object.freeze([
  { key: "letters", at: 1, label: "First Letter", icon: "sparkle" },
  { key: "letters", at: 5, label: "Curious Explorer", icon: "globe" },
  { key: "letters", at: 10, label: "Rainbow Tracer", icon: "star" },
  { key: "letters", at: 26, label: "Alphabet Adventurer", icon: "trophy" },
  { key: "numbers", at: 5, label: "Number Spotter", icon: "dice" },
  { key: "numbers", at: 10, label: "Number Star", icon: "trophy" },
]);
