// The detail of a call, on hover and on focus. Runs in the browser.
const tip = document.querySelector("#tip");
const GAP = 8;

function show(call) {
  tip.textContent = call.getAttribute("aria-label");
  tip.hidden = false;
  const mark = call.getBoundingClientRect();
  const box = tip.getBoundingClientRect();
  tip.style.left = `${Math.max(GAP, Math.min(mark.left, innerWidth - box.width - GAP))}px`;
  tip.style.top = `${mark.top > box.height + GAP ? mark.top - box.height - GAP : mark.bottom + GAP}px`;
}
const hide = () => { tip.hidden = true; };

for (const call of document.querySelectorAll(".call")) {
  call.addEventListener("pointerenter", () => show(call));
  call.addEventListener("pointerleave", hide);
  call.addEventListener("focus", () => show(call));
  call.addEventListener("blur", hide);
}
addEventListener("keydown", (event) => { if (event.key === "Escape") hide(); });
addEventListener("scroll", hide, { passive: true });
