import { $, $$, esc, shuffle, pickOne } from "../dom.js";
import { ALPHABET, STARS } from "../constants.js";
import { addStars } from "../state.js";
import { sound, speak } from "../audio.js";
import { icon } from "../icons.js";
import { burstFrom } from "./celebrate.js";

const pickDistractors = (pool, exclude, n = 3) => shuffle(pool.filter(x => x !== exclude)).slice(0, n);

/** Each game builds one round: prompt, unique choices, the answer, and optional visual. */
const GAMES = {
  find: () => {
    const target = pickOne(ALPHABET);
    return { title: `Find the letter ${target}`, say: `Can you find the letter ${target}?`, answer: target, choices: [target, ...pickDistractors(ALPHABET, target)], win: "You found it!", miss: "Try another one!" };
  },
  match: () => {
    const upper = pickOne(ALPHABET), lower = upper.toLowerCase();
    return { title: `Find small ${lower}`, body: `Which small letter matches ${upper}?`, say: `Which small letter matches capital ${upper}?`, answer: lower, choices: [lower, ...pickDistractors(ALPHABET, upper).map(x => x.toLowerCase())], win: "A perfect match!", miss: "Look again!" };
  },
  count: () => {
    const n = 1 + Math.floor(Math.random() * 10), pool = Array.from({ length: 10 }, (_, i) => String(i + 1));
    const visual = `<div class="count-stars" aria-label="${n} stars">${Array.from({ length: n }, (_, i) => icon("star", "").replace('class="icon', `style="--i:${i}" class="icon`)).join("")}</div>`;
    return { title: "How many stars?", say: "How many stars can you count?", answer: String(n), choices: [String(n), ...pickDistractors(pool, String(n))], visual, win: `${n}! You counted them!`, miss: "Count again!" };
  },
};

function play(kind) {
  const round = GAMES[kind](), area = $("gameArea");
  area.classList.remove("hidden");
  area.innerHTML = `
    <h3>${esc(round.title)}</h3>
    ${round.body ? `<p>${esc(round.body)}</p>` : ""}
    ${round.visual || ""}
    <div class="answer-options">${shuffle(round.choices).map(c => `<button type="button" data-answer="${esc(c)}">${esc(c)}</button>`).join("")}</div>
    <p id="gameFeedback" role="status"></p>
    <div class="trace-actions">
      <button class="listen" type="button" id="gameListen" aria-label="Listen">${icon("speaker")}</button>
      <button class="soft-button hidden" type="button" id="gameAgain">${icon("refresh")}<span>Play again</span></button>
    </div>`;
  let solved = false;
  $("gameListen").addEventListener("click", () => speak(round.say));
  area.querySelector(".answer-options").addEventListener("click", e => {
    const btn = e.target.closest("[data-answer]");
    if (!btn || solved || btn.disabled) return;
    if (btn.dataset.answer === round.answer) {
      solved = true; // one reward per round
      btn.classList.add("right");
      $$("[data-answer]", area).forEach(b => { b.disabled = true; });
      $("gameFeedback").textContent = round.win;
      $("gameAgain").classList.remove("hidden");
      addStars(STARS.game);
      burstFrom(btn);
      speak(round.win);
    } else {
      btn.disabled = true; // gentle: just fade the wrong one
      $("gameFeedback").textContent = round.miss;
      sound("tap");
    }
  });
  $("gameAgain").addEventListener("click", () => play(kind));
  speak(round.say);
  area.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
}

export function initGames() {
  $("startFindGame").addEventListener("click", () => play("find"));
  $("startMatchGame").addEventListener("click", () => play("match"));
  $("startCountGame").addEventListener("click", () => play("count"));
}
