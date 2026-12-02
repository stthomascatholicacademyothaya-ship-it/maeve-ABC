import { $, $$ } from "../dom.js";
import { ALPHABET, DIGITS } from "../constants.js";

/**
 * Tiny hash router. Hash values are plain `#name` or `#name-X` (X = letter),
 * so the browser back button and shareable links work.
 */
const PARENT_NAV = { trace: "alphabet", number: "numbers", country: "world", settings: "home" };
const VIEW_ID = { number: "trace" }; // #number-5 reuses the tracing screen
const VIEWS = new Set(["home", "alphabet", "numbers", "trace", "number", "world", "country", "games", "progress", "settings"]);
const ARG_OK = { trace: a => ALPHABET.includes(a), country: a => ALPHABET.includes(a), number: a => DIGITS.includes(a) };
const FALLBACK = { trace: "alphabet", country: "world", number: "numbers" };

const handlers = new Map(); // view name -> (arg) => void
let guard = () => true;     // async/sync gate (grown-up check)
let current = "";

export const onEnter = (view, fn) => handlers.set(view, fn);
export const setGuard = fn => { guard = fn; };

export function parseHash(hash = location.hash) {
  const [name, arg] = hash.replace(/^#/, "").split("-");
  if (!VIEWS.has(name)) return { name: "home" };
  if (ARG_OK[name]) return ARG_OK[name](arg) ? { name, arg } : { name: FALLBACK[name] };
  return { name };
}

export function navigate(name, arg) {
  const next = arg ? `#${name}-${arg}` : `#${name}`;
  if (location.hash === next) render(); else location.hash = next;
}

async function render() {
  const { name, arg } = parseHash();
  if (name === "settings" && current !== "settings" && !(await guard("settings"))) {
    history.replaceState(null, "", current ? `#${current}` : "#home");
    return;
  }
  current = name;
  $$(".view").forEach(v => v.classList.toggle("active", v.id === `${VIEW_ID[name] || name}View`));
  const navTarget = PARENT_NAV[name] || name;
  $$(".nav-item").forEach(n => {
    const on = n.dataset.view === navTarget;
    n.classList.toggle("active", on);
    if (on) n.setAttribute("aria-current", "page"); else n.removeAttribute("aria-current");
  });
  handlers.get(name)?.(arg);
  window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  document.title = name === "home" ? "Maeve ABC: Little Explorers" : `${name[0].toUpperCase()}${name.slice(1)} · Maeve ABC`;
  document.dispatchEvent(new CustomEvent("viewchange", { detail: { name, arg } }));
}

export function startRouter() {
  document.addEventListener("click", e => {
    const link = e.target.closest("[data-view]");
    if (!link) return;
    e.preventDefault();
    navigate(link.dataset.view);
  });
  window.addEventListener("hashchange", render);
  render();
}
