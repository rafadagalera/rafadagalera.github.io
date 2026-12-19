const diagram = document.querySelector("svg");
for (let i = 0; i < 120; i++) {
  const angle = i * 3;
  const t = (angle * Math.PI) / 180;
  const ring = document.createElementNS(diagram.namespaceURI, "ellipse");
  ring.setAttribute("cx", 125 + 22 * Math.cos(3 * t));
  ring.setAttribute("cy", 0);
  ring.setAttribute("rx", 74 + 18 * Math.sin(3 * t));
  ring.setAttribute("ry", 112 + 38 * Math.cos(3 * t));
  ring.setAttribute(
    "transform",
    "rotate(" +
      angle +
      ") rotate(" +
      35 * Math.sin(3 * t) +
      " " +
      ring.getAttribute("cx") +
      " 0)",
  );
  diagram.append(ring);
}
const motion = document.querySelector("#motion");
const preference = matchMedia("(prefers-reduced-motion: reduce)");
function syncMotion() {
  motion.hidden = preference.matches;
}
syncMotion();
preference.addEventListener("change", syncMotion);
motion.addEventListener("click", () => {
  const paused = diagram.style.animationPlayState === "paused";
  diagram.style.animationPlayState = paused ? "running" : "paused";
  motion.textContent = paused ? "Pause animation" : "Resume animation";
});
