import { $ } from "../dom.js";

/** Child-friction check using a <dialog> (replaces window.prompt). Not a security boundary. */
export function adultCheck() {
  const dialog = $("gateDialog"), input = $("gateAnswer"), question = $("gateQuestion");
  const a = 6 + Math.floor(Math.random() * 6), b = 6 + Math.floor(Math.random() * 6);
  question.textContent = `What is ${a} + ${b}?`;
  input.value = "";
  return new Promise(resolve => {
    const done = ok => { dialog.removeEventListener("close", onClose); resolve(ok); };
    const onClose = () => done(dialog.returnValue === "ok" && input.value.trim() === String(a + b));
    dialog.addEventListener("close", onClose);
    dialog.returnValue = "";
    if (typeof dialog.showModal === "function") { dialog.showModal(); input.focus(); }
    else { // very old browsers
      const answer = prompt(`Grown-up check: what is ${a} + ${b}?`);
      done(answer !== null && answer.trim() === String(a + b));
    }
  });
}
