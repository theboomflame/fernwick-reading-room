(() => {
  "use strict";
  const replay = document.getElementById("walkthrough");
  if (!replay) return;
  const steps = [...replay.querySelectorAll("[data-walk-step]")];
  const panels = [...replay.querySelectorAll("[data-walk-panel]")];
  const status = replay.querySelector(".walk-status");
  function show(step, announce) {
    for (const button of steps) {
      button.setAttribute("aria-pressed", String(button.dataset.walkStep === step));
    }
    for (const panel of panels) {
      const selected = panel.dataset.walkPanel === step;
      panel.hidden = !selected;
      if (selected && announce) status.textContent = "Showing step " + step + " of " + panels.length + ".";
    }
  }
  for (const button of steps) {
    button.setAttribute("aria-controls", "walk-panels");
    button.addEventListener("click", () => show(button.dataset.walkStep, true));
  }
  show(steps[0].dataset.walkStep, false);
  replay.querySelector(".walk-controls").hidden = false;
})();
