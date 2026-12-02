import { $ } from "../dom.js";
import { jingle } from "../audio.js";

const COLORS = ["#ef7b5a", "#ffc94d", "#4fae85", "#7c6cd6", "#4aa3d8", "#ff8fb1"];
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
let canvas, ctx, parts = [], running = false, dpr = 1;

function setup() {
  canvas ||= $("fxCanvas");
  ctx ||= canvas.getContext("2d");
  dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
}

function star(c, r) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2, rad = i % 2 ? r * 0.45 : r;
    c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  c.closePath();
  c.fill();
}

function frame() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => p.life > 0 && p.y < innerHeight + 40);
  for (const p of parts) {
    p.vy += p.g; p.vx *= 0.992; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = Math.min(1, p.life / 25);
    ctx.fillStyle = p.color;
    if (p.shape === "star") star(ctx, p.size);
    else if (p.shape === "dot") { ctx.beginPath(); ctx.arc(0, 0, p.size * 0.6, 0, 7); ctx.fill(); }
    else ctx.fillRect(-p.size, -p.size / 2, p.size * 2, p.size);
    ctx.restore();
  }
  if (parts.length) requestAnimationFrame(frame); else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
}

function spawn(x, y, n, { spread = Math.PI * 2, angle = -Math.PI / 2, power = 11, gravity = 0.32, size = 9 } = {}) {
  for (let i = 0; i < n; i++) {
    const a = angle + (Math.random() - 0.5) * spread, v = power * (0.45 + Math.random() * 0.75);
    parts.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: gravity,
      rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.35, size: size * (0.7 + Math.random() * 0.7),
      color: COLORS[(Math.random() * COLORS.length) | 0], shape: ["star", "dot", "rect"][(Math.random() * 3) | 0],
      life: 110 + Math.random() * 60,
    });
  }
  if (!running) { running = true; requestAnimationFrame(frame); }
}

/** Small sparkle puff (e.g. a finished stroke). `el` or {x,y} in viewport px. */
export function sparkle(at, n = 14) {
  if (reduced()) return;
  setup();
  const r = at.getBoundingClientRect ? at.getBoundingClientRect() : null;
  spawn(r ? r.left + r.width / 2 : at.x, r ? r.top + r.height / 2 : at.y, n, { power: 5, gravity: 0.12, size: 6 });
}

/** Big win: cannons from both bottom corners plus a star shower from the top. */
export function celebrate() {
  jingle();
  if (reduced()) return;
  setup();
  const w = innerWidth, h = innerHeight;
  spawn(w * 0.1, h * 0.85, 55, { spread: 0.9, angle: -Math.PI / 3, power: 17 });
  spawn(w * 0.9, h * 0.85, 55, { spread: 0.9, angle: (-2 * Math.PI) / 3, power: 17 });
  let k = 0;
  const rain = setInterval(() => {
    spawn(Math.random() * w, -10, 8, { spread: 0.5, angle: Math.PI / 2, power: 3, gravity: 0.1 });
    if (++k > 14) clearInterval(rain);
  }, 120);
}

/** Medium burst from an element (game win). */
export function burstFrom(el, n = 36) {
  jingle();
  if (reduced()) return;
  setup();
  const r = el.getBoundingClientRect();
  spawn(r.left + r.width / 2, r.top + r.height / 2, n, { power: 12 });
}

window.addEventListener("resize", () => { if (canvas) setup(); });
