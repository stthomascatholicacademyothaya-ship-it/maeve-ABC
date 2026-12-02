import { $, $$, toast } from "../dom.js";
import { COUNTRY_BY_LETTER } from "../data/countries.js";
import { GLYPH_BOX, strokesFor } from "../data/glyphs.js";
import { ALPHABET, DIGITS, STARS } from "../constants.js";
import { progress, hasDone, hasNumber, markLetterDone, markNumberDone } from "../state.js";
import { sound, speak } from "../audio.js";
import { celebrate, sparkle } from "./celebrate.js";
import { mascot } from "../icons.js";
import { navigate } from "./router.js";

const CELL = 4;              // coverage grid resolution (CSS px)
const BRUSH = 30;            // forgiving hit width (CSS px) used for the coverage mask
const STROKE_DONE = 0.58;    // share of a stroke that must be covered
const NUMBER_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];

const canvas = $("traceCanvas");
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

let kind = "letter", key = "A", letterCase = "upper";
let strokes = [];          // [{ d, path2d, pts, mask, total, covered, done }]
let ink = [];              // user's drawn polylines (CSS px)
let drawing = false, current = null, demo = null, scale = 1, ox = 0, oy = 0, cssW = 0, cssH = 0, cols = 0, rows = 0, raf = 0, celebrated = false;

const glyphChar = () => (kind === "digit" ? key : letterCase === "upper" ? key : key.toLowerCase());
const activeIndex = () => strokes.findIndex(s => !s.done);
const setHint = text => { $("canvasHint").textContent = text; };
const setStep = text => { $("stepLabel").textContent = text; };

/* ---------- open ---------- */
export function openGlyph(nextKind, nextKey) {
  kind = nextKind; key = nextKey; letterCase = "upper"; celebrated = false;
  const isDigit = kind === "digit";
  const word = isDigit ? NUMBER_WORDS[Number(key)] : COUNTRY_BY_LETTER[key].name;
  $("traceTitle").textContent = `Let’s trace ${key}!`;
  $("traceEyebrow").textContent = isDigit ? `NUMBER ${key} · ${word.toUpperCase()}` : `LETTER ${key} · ${word.toUpperCase()}`;
  $("previewLetter").textContent = key;
  $("previewLetter").style.color = "";
  $("caseSwitch").classList.toggle("off", isDigit);
  $$(".case-button").forEach(b => { const on = b.dataset.case === "upper"; b.classList.toggle("selected", on); b.setAttribute("aria-pressed", String(on)); });
  const back = document.querySelector("#traceView .back-btn");
  back.dataset.view = isDigit ? "numbers" : "alphabet";
  $("winOverlay").hidden = true;
  $("traceStars").textContent = progress.stars;
  requestAnimationFrame(() => { build(); speak(isDigit ? `Let's trace the number ${word}.` : `Let's trace the letter ${key}.`); });
}

/* ---------- geometry ---------- */
let probe;
// Attached (hidden) path element used to sample points along each stroke.
function probeEl() {
  if (!probe) { probe = document.createElementNS("http://www.w3.org/2000/svg", "path"); $("iconSprite").appendChild(probe); }
  return probe;
}
function toScreen(x, y) { return { x: ox + x * scale, y: oy + y * scale }; }

function build() {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  cssW = rect.width; cssH = rect.height;
  const dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  scale = Math.min(cssW / (GLYPH_BOX.w + 20), cssH / (GLYPH_BOX.h + 10));
  ox = (cssW - GLYPH_BOX.w * scale) / 2;
  oy = (cssH - GLYPH_BOX.h * scale) / 2;
  cols = Math.ceil(cssW / CELL); rows = Math.ceil(cssH / CELL);

  const paths = strokesFor(kind === "digit" ? "digit" : letterCase, key);
  const probe = probeEl();
  const mc = document.createElement("canvas");
  mc.width = Math.round(cssW); mc.height = Math.round(cssH);
  const m = mc.getContext("2d", { willReadFrequently: true });

  strokes = paths.map(d => {
    probe.setAttribute("d", d);
    const len = probe.getTotalLength(), n = Math.max(8, Math.ceil(len / 3));
    const pts = Array.from({ length: n + 1 }, (_, i) => { const p = probe.getPointAtLength((len * i) / n); return { x: p.x, y: p.y }; });
    // Coverage mask: where a child's finger should land for this stroke.
    m.setTransform(1, 0, 0, 1, 0, 0);
    m.clearRect(0, 0, mc.width, mc.height);
    m.setTransform(scale, 0, 0, scale, ox, oy);
    m.lineWidth = BRUSH / scale; m.lineCap = m.lineJoin = "round"; m.strokeStyle = "#000";
    m.stroke(new Path2D(d));
    m.setTransform(1, 0, 0, 1, 0, 0);
    const px = m.getImageData(0, 0, mc.width, mc.height).data, mask = new Uint8Array(cols * rows);
    let total = 0;
    for (let yy = 0; yy < mc.height; yy += CELL) for (let xx = 0; xx < mc.width; xx += CELL) {
      if (px[(yy * mc.width + xx) * 4 + 3] > 40) { mask[Math.floor(yy / CELL) * cols + Math.floor(xx / CELL)] = 1; total++; }
    }
    return { d, path2d: new Path2D(d), pts, mask, seen: new Uint8Array(cols * rows), total, covered: 0, done: false };
  });
  ink = []; current = null; demo = null;
  updateLabels();
  startLoop();
}

/* ---------- drawing ---------- */
function render(now = performance.now()) {
  const ctx = canvas.getContext("2d"), dpr = canvas.width / cssW;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssW, cssH);
  ctx.fillStyle = "#fff9ef"; ctx.fillRect(0, 0, cssW, cssH);

  // handwriting lines: top, middle (x-height), baseline
  ctx.save(); ctx.setLineDash([6, 8]); ctx.lineWidth = 2; ctx.strokeStyle = "#ecd9c3";
  for (const y of [GLYPH_BOX.top, GLYPH_BOX.mid, GLYPH_BOX.base]) {
    const p = toScreen(0, y); ctx.beginPath(); ctx.moveTo(8, p.y); ctx.lineTo(cssW - 8, p.y); ctx.stroke();
  }
  ctx.restore();

  const guide = progress.settings.guide, act = activeIndex();
  ctx.save();
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy);
  ctx.lineCap = ctx.lineJoin = "round";
  strokes.forEach((s, i) => {
    if (s.done) { ctx.setLineDash([]); ctx.lineWidth = 15 / scale; ctx.strokeStyle = "#8fd0ad"; ctx.stroke(s.path2d); return; }
    if (!guide && i !== act) return;
    ctx.lineWidth = (i === act ? 16 : 12) / scale;
    ctx.strokeStyle = i === act ? "#f2c9b6" : "#eadfd2";
    ctx.setLineDash([0.1, 20 / scale]);
    ctx.stroke(s.path2d);
  });
  ctx.restore();

  // user's ink
  ctx.lineCap = ctx.lineJoin = "round"; ctx.strokeStyle = "#e2694a"; ctx.lineWidth = 14;
  for (const line of ink) { ctx.beginPath(); line.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke(); }

  // start dot + number for each unfinished stroke (the active one pulses)
  if (guide) strokes.forEach((s, i) => {
    if (s.done) return;
    const p = toScreen(s.pts[0].x, s.pts[0].y), isAct = i === act;
    const pulse = isAct && !reduced() ? 1 + 0.18 * Math.sin(now / 220) : 1;
    ctx.beginPath(); ctx.arc(p.x, p.y, (isAct ? 17 : 13) * pulse, 0, 7);
    ctx.fillStyle = isAct ? "#2d7d59" : "#9aa8a2"; ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = `800 ${isAct ? 18 : 15}px Nunito, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(String(i + 1), p.x, p.y + 1);
  });

  // "Show me" animation: a bright hand-dot travelling the stroke
  if (demo) drawDemo(ctx, now);
}

function drawDemo(ctx, now) {
  const t = now - demo.start, perStroke = 1100, pause = 350;
  const idx = Math.floor(t / (perStroke + pause));
  if (idx >= strokes.length) { demo = null; setHint("Now you try!"); updateLabels(); return; }
  const local = Math.min(1, (t - idx * (perStroke + pause)) / perStroke);
  ctx.lineCap = ctx.lineJoin = "round";
  strokes.forEach((s, i) => {
    if (i > idx) return;
    const upto = i < idx ? s.pts.length : Math.max(2, Math.floor(s.pts.length * easeInOut(local)));
    ctx.beginPath(); ctx.strokeStyle = "#7c6cd6"; ctx.lineWidth = 16;
    s.pts.slice(0, upto).forEach((q, k) => { const p = toScreen(q.x, q.y); k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); });
    ctx.stroke();
  });
  const s = strokes[idx], head = s.pts[Math.min(s.pts.length - 1, Math.floor(s.pts.length * easeInOut(local)))], hp = toScreen(head.x, head.y);
  ctx.beginPath(); ctx.arc(hp.x, hp.y, 20, 0, 7); ctx.fillStyle = "#ffc94d"; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = "#fff"; ctx.stroke();
  setStep(`Stroke ${idx + 1} of ${strokes.length}`);
}
const easeInOut = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

function startLoop() {
  cancelAnimationFrame(raf);
  const tick = now => {
    if (!$("traceView").classList.contains("active")) return;
    render(now);
    // Keep animating while something moves; otherwise a static frame is enough.
    if (demo || (!reduced() && strokes.some(s => !s.done))) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

function updateLabels() {
  const act = activeIndex();
  if (demo) return;
  if (act === -1) setStep("All done!");
  else setStep(strokes.length > 1 ? `Stroke ${act + 1} of ${strokes.length}` : "Start at the green dot");
  if (!drawing) setHint(progress.settings.guide ? "Follow the dots" : "Trace it your way");
}

/* ---------- input ---------- */
const pos = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

function mark({ x, y }) {
  const cx = Math.round(x / CELL), cy = Math.round(y / CELL), r = Math.ceil(BRUSH / CELL / 2) + 1;
  for (const s of strokes) {
    if (s.done) continue;
    for (let gy = cy - r; gy <= cy + r; gy++) for (let gx = cx - r; gx <= cx + r; gx++) {
      if (gx < 0 || gy < 0 || gx >= cols || gy >= rows || (gx - cx) ** 2 + (gy - cy) ** 2 > r * r) continue;
      const i = gy * cols + gx;
      if (s.mask[i] && !s.seen[i]) { s.seen[i] = 1; s.covered++; }
    }
  }
}

function onDown(e) {
  if (demo || (e.pointerType === "mouse" && e.button !== 0)) return;
  e.preventDefault();
  drawing = true;
  try { canvas.setPointerCapture(e.pointerId); } catch { /* unsupported */ }
  current = [pos(e)]; ink.push(current);
  mark(current[0]);
  sound("tap");
  startLoop();
}
function onMove(e) {
  if (!drawing) return;
  e.preventDefault();
  const last = current[current.length - 1], p = pos(e);
  const steps = Math.max(1, Math.ceil(Math.hypot(p.x - last.x, p.y - last.y) / CELL));
  for (let i = 1; i <= steps; i++) { const q = { x: last.x + ((p.x - last.x) * i) / steps, y: last.y + ((p.y - last.y) * i) / steps }; current.push(q); mark(q); }
  render();
}
function onEnd() {
  if (!drawing) return;
  drawing = false;
  const before = strokes.filter(s => s.done).length;
  for (const s of strokes) if (!s.done && s.total && s.covered / s.total >= STROKE_DONE) s.done = true;
  const gained = strokes.filter(s => s.done).length - before;
  if (gained > 0) {
    const last = strokes.find(s => s.done && !s.celebrated);
    strokes.forEach(s => { if (s.done) s.celebrated = true; });
    const end = toScreen(last.pts[last.pts.length - 1].x, last.pts[last.pts.length - 1].y), r = canvas.getBoundingClientRect();
    sparkle({ x: r.left + end.x, y: r.top + end.y });
    sound("ding");
  }
  if (strokes.every(s => s.done)) { ink = []; render(); complete(); return; }
  if (gained > 0) { ink = []; setHint("Great! Next stroke"); }
  else setHint(progress.settings.guide ? "Keep going along the dots" : "Nice try! Keep going");
  updateLabelsKeepHint();
  startLoop();
}
function updateLabelsKeepHint() {
  const act = activeIndex();
  setStep(act === -1 ? "All done!" : strokes.length > 1 ? `Stroke ${act + 1} of ${strokes.length}` : "Start at the green dot");
}

/* ---------- win ---------- */
function complete() {
  if (celebrated) return;
  celebrated = true;
  const isDigit = kind === "digit", first = isDigit ? markNumberDone(key, STARS.number) : markLetterDone(key, STARS.letter);
  const name = isDigit ? NUMBER_WORDS[Number(key)] : COUNTRY_BY_LETTER[key].name;
  $("winGlyph").textContent = glyphChar();
  $("winMascot").innerHTML = mascot();
  $("completionMessage").textContent = isDigit ? `${key} is ${name}!` : `${key} is for ${name}!`;
  $("visitCountry").hidden = isDigit;
  $("traceStars").textContent = progress.stars;
  setHint(first ? "You did it!" : "Lovely again!");
  const preview = $("letterPreview");
  $("previewLetter").style.color = "#2d7d59";
  preview.classList.add("celebrate");
  setTimeout(() => preview.classList.remove("celebrate"), 1000);
  // Let the green ink land, then celebrate.
  setTimeout(() => {
    $("winOverlay").hidden = false;
    $("nextLetter").focus({ preventScroll: true });
    celebrate();
    speak(first ? `Well done! ${isDigit ? `${key} is ${name}` : `${key} is for ${name}`}.` : "Great tracing again!");
  }, reduced() ? 0 : 450);
}

function closeWin() { $("winOverlay").hidden = true; }
function again() { closeWin(); celebrated = false; build(); }

/* ---------- controls ---------- */
function showMe() {
  if (!strokes.length) return;
  ink = []; strokes.forEach(s => { s.done = false; s.covered = 0; s.seen.fill(0); s.celebrated = false; });
  speak(kind === "digit" ? `Let's write the number ${key}.` : `Let's write ${glyphChar()}.`);
  if (reduced()) { setHint("Start at 1, then follow the numbers"); render(); return; }
  demo = { start: performance.now() };
  setHint("Watch the yellow dot…");
  startLoop();
}

export function initTracing() {
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onEnd);
  canvas.addEventListener("pointercancel", onEnd);
  canvas.addEventListener("lostpointercapture", onEnd);

  $("clearTrace").addEventListener("click", () => { celebrated = false; build(); setHint("Fresh start. You can do it!"); });
  $("traceHelp").addEventListener("click", showMe);
  $("traceListen").addEventListener("click", () => speak(kind === "digit" ? `This is the number ${NUMBER_WORDS[Number(key)]}. Start at the green dot.` : `This is the letter ${key}. Start at the green dot.`));
  $$(".case-button").forEach(b => b.addEventListener("click", () => {
    letterCase = b.dataset.case; celebrated = false;
    $$(".case-button").forEach(x => { x.classList.toggle("selected", x === b); x.setAttribute("aria-pressed", String(x === b)); });
    $("previewLetter").textContent = glyphChar();
    build();
  }));

  $("visitCountry").addEventListener("click", () => { closeWin(); navigate("country", key); });
  $("winAgain").addEventListener("click", again);
  $("nextLetter").addEventListener("click", () => {
    closeWin();
    if (kind === "digit") navigate("number", DIGITS[(DIGITS.indexOf(key) + 1) % DIGITS.length]);
    else navigate("trace", ALPHABET[(ALPHABET.indexOf(key) + 1) % ALPHABET.length]);
  });
  $("winOverlay").addEventListener("click", e => { if (e.target === $("winOverlay")) closeWin(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("winOverlay").hidden) closeWin(); });
  document.addEventListener("viewchange", () => { if (!$("traceView").classList.contains("active")) { cancelAnimationFrame(raf); closeWin(); } });

  let t;
  window.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => { if ($("traceView").classList.contains("active") && !drawing) build(); }, 150); });
  document.fonts?.ready.then(() => { if ($("traceView").classList.contains("active")) startLoop(); });
}
