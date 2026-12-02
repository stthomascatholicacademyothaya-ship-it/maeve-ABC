import { $, toast } from "../dom.js";
import { progress, setSetting, reset, exportBackup, importBackup } from "../state.js";
import { adultCheck } from "./adult-gate.js";
import { icon } from "../icons.js";

const TOGGLES = { effectsSetting: "effects", voiceSetting: "voice", guideSetting: "guide" };

/** Keep every control that reflects a setting in sync (header button + checkboxes). */
export function syncSettingsUI() {
  for (const [id, key] of Object.entries(TOGGLES)) $(id).checked = progress.settings[key];
  const btn = $("soundToggle");
  btn.innerHTML = icon(progress.settings.effects ? "speaker" : "speaker-off");
  btn.setAttribute("aria-pressed", String(progress.settings.effects));
}

export function initSettings() {
  for (const [id, key] of Object.entries(TOGGLES)) $(id).addEventListener("change", e => setSetting(key, e.target.checked));

  $("soundToggle").addEventListener("click", () => {
    setSetting("effects", !progress.settings.effects);
    toast(progress.settings.effects ? "Sound on" : "Sound off");
  });

  $("exportProgress").addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob([exportBackup()], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "maeve-abc-progress-backup.json" });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("Progress backup prepared");
  });

  $("importProgressButton").addEventListener("click", () => $("importProgressFile").click());
  $("importProgressFile").addEventListener("change", async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      JSON.parse(text); // fail early on non-JSON before asking for confirmation
      if (!confirm("Restore this backup? Your current progress will be combined with it, not erased.")) return;
      importBackup(text);
      toast("Your discoveries have been restored!");
    } catch (err) {
      toast(err instanceof SyntaxError ? "Could not read that backup file" : err.message);
    } finally { e.target.value = ""; }
  });

  $("resetProgress").addEventListener("click", async () => {
    if (!(await adultCheck())) return;
    if (confirm("Would you like to reset all stars, letters and discoveries on this device?")) {
      reset();
      toast("Your adventure is ready for a fresh start.");
    }
  });
}
