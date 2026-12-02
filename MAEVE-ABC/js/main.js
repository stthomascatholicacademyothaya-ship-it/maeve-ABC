import { $ } from "./dom.js";
import { speak } from "./audio.js";
import { mascot } from "./icons.js";
import { onProgressChange } from "./state.js";
import { onEnter, setGuard, startRouter } from "./features/router.js";
import { adultCheck } from "./features/adult-gate.js";
import { initTracing, openGlyph } from "./features/tracing.js";
import { initGames } from "./features/games.js";
import { initSettings, syncSettingsUI } from "./features/settings.js";
import { initViews, renderAlphabet, renderNumbers, renderWorld, renderCountry, renderStats } from "./features/views.js";
import { toast } from "./dom.js";

function updateOnlineStatus() {
  $("offlineStatus").innerHTML = `<i></i> ${navigator.onLine ? "Ready" : "Offline · still works"}`;
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator) || location.protocol === "file:") return;
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

function init() {
  initViews();
  initTracing();
  initGames();
  initSettings();

  $("heroMascot").innerHTML = mascot();
  renderAlphabet();
  renderNumbers();
  renderWorld();
  renderStats();
  syncSettingsUI();
  onProgressChange(() => { renderAlphabet(); renderNumbers(); renderStats(); syncSettingsUI(); });

  // Any element with data-say speaks its text when tapped (spoken guide for pre-readers).
  document.addEventListener("click", e => { const el = e.target.closest("[data-say]"); if (el) speak(el.dataset.say); });

  onEnter("alphabet", renderAlphabet);
  onEnter("trace", l => openGlyph("letter", l));
  onEnter("number", d => openGlyph("digit", d));
  onEnter("numbers", renderNumbers);
  onEnter("world", renderWorld);
  onEnter("country", renderCountry);
  onEnter("progress", () => { renderAlphabet(); renderStats(); });
  setGuard(async () => {
    const ok = await adultCheck();
    if (!ok) toast("Grown-up corner stays protected");
    return ok;
  });

  window.addEventListener("online", updateOnlineStatus);
  window.addEventListener("offline", updateOnlineStatus);
  updateOnlineStatus();

  startRouter();
  registerServiceWorker();
}

init();
