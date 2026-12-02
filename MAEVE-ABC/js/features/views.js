import { $, esc } from "../dom.js";
import { ALPHABET, DIGITS, TILE_COLORS, BADGES } from "../constants.js";
import { COUNTRIES, COUNTRY_BY_LETTER } from "../data/countries.js";
import { progress, hasDone, hasNumber, hasCountry, markCountrySeen } from "../state.js";
import { sound, speak } from "../audio.js";
import { icon, THEME_ICON } from "../icons.js";
import { navigate } from "./router.js";

const tick = `<span class="tick">${icon("check")}</span>`;

const letterTiles = () => ALPHABET.map((l, i) => {
  const color = TILE_COLORS[i % TILE_COLORS.length], done = hasDone(l);
  return `<button class="letter-tile" type="button" data-letter="${l}" style="--tile:${color};--i:${i}" aria-label="Letter ${l}${done ? ", traced" : ""}"><strong>${l}</strong><small aria-hidden="true">${l.toLowerCase()}</small>${done ? tick : ""}</button>`;
}).join("");

export function renderAlphabet() {
  const html = letterTiles();
  $("alphabetGrid").innerHTML = html;
  $("progressAlphabet").innerHTML = html;
}

export function renderNumbers() {
  $("numberGrid").innerHTML = DIGITS.map((d, i) => {
    const color = TILE_COLORS[(i + 3) % TILE_COLORS.length], done = hasNumber(d);
    return `<button class="letter-tile" type="button" data-number="${d}" style="--tile:${color};--i:${i}" aria-label="Number ${d}${done ? ", traced" : ""}"><strong>${d}</strong>${done ? tick : ""}</button>`;
  }).join("");
}

export function renderWorld() {
  $("countryGrid").innerHTML = COUNTRIES.map((c, i) =>
    `<button class="country-tile" type="button" data-country="${c.letter}" style="--i:${i}"><span class="badge-circle" aria-hidden="true">${c.letter}</span><span><b>${esc(c.name)}</b><small>${hasCountry(c.letter) ? "Visited" : "New place"}</small></span></button>`).join("");
}

export function renderCountry(letter) {
  const c = COUNTRY_BY_LETTER[letter], already = hasCountry(letter);
  $("countryDetail").innerHTML = `
    <div class="country-hero" aria-hidden="true">${icon(THEME_ICON[c.theme] || "globe")}</div>
    <p class="eyebrow">${c.letter} is for</p>
    <h2>${esc(c.name)}</h2>
    <p class="country-fact">${esc(c.fact)}</p>
    <div class="fact-chips">
      <span class="fact-chip">${icon("globe")}${esc(c.continent)}</span>
      <span class="fact-chip">${icon("pin")}${esc(c.landmark)}</span>
      <span class="fact-chip">${icon("paw")}${esc(c.animal)}</span>
      <span class="fact-chip">${icon("building")}${esc(c.capital)}</span>
      <span class="fact-chip">${icon("chat")}${esc(c.hello)}</span>
    </div>
    <div class="passport-stamp">${icon(already ? "check" : "star")}<span>${already ? "Stamp collected" : "New stamp!"}</span></div>
    <div><button class="big-btn" type="button" id="countrySay">${icon("speaker")}<span>Say hello</span></button></div>`;
  $("countrySay").addEventListener("click", () => { speak(`${c.name}. ${c.hello}. ${c.fact}`); sound("pop"); });
  if (markCountrySeen(letter)) speak(`${c.letter} is for ${c.name}.`);
}

export function renderStats() {
  const n = progress.done.length, m = progress.numbers.length;
  $("homeProgress").textContent = `${n} of ${ALPHABET.length} letters · ${m} of ${DIGITS.length} numbers`;
  $("homeProgressBar").style.width = `${((n + m) / (ALPHABET.length + DIGITS.length)) * 100}%`;
  $("statStars").textContent = progress.stars;
  $("statLetters").textContent = `${n} / ${ALPHABET.length}`;
  $("statNumbers").textContent = `${m} / ${DIGITS.length}`;
  $("statCountries").textContent = progress.countries.length;
  $("traceStars").textContent = progress.stars;
  const counts = { letters: n, numbers: m };
  const earned = BADGES.filter(b => counts[b.key] >= b.at);
  $("badgeList").innerHTML = earned.length
    ? earned.map(b => `<span class="badge">${icon(b.icon)}${esc(b.label)}</span>`).join("")
    : `<p class="badge-empty">${icon("sparkle")}<span>Trace a letter to win your first badge!</span></p>`;
}

export function initViews() {
  for (const id of ["alphabetGrid", "progressAlphabet"]) {
    $(id).addEventListener("click", e => { const t = e.target.closest("[data-letter]"); if (t) navigate("trace", t.dataset.letter); });
  }
  $("numberGrid").addEventListener("click", e => { const t = e.target.closest("[data-number]"); if (t) navigate("number", t.dataset.number); });
  $("countryGrid").addEventListener("click", e => { const t = e.target.closest("[data-country]"); if (t) navigate("country", t.dataset.country); });
}
