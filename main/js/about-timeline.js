/**
 * Scroll-progress timeline for the About Us "Our Journey" section.
 * Vanilla port of a Framer Motion useScroll/useTransform timeline:
 * the vertical line fills as the section scrolls through the viewport,
 * and each item reveals + highlights its dot as it comes into view.
 */
(function () {
  "use strict";

  const wrap = document.getElementById("timeline-wrap");
  const progress = document.getElementById("timeline-progress");
  if (!wrap || !progress) return;

  const items = Array.from(wrap.querySelectorAll(".timeline-item"));

  function updateProgress() {
    const rect = wrap.getBoundingClientRect();
    const viewportH = window.innerHeight;

    // Progress starts when the top of the wrap reaches ~85% down the viewport
    // and completes when the bottom reaches the vertical center — mirrors the
    // "start 10%, end 50%" scroll offsets from the original component.
    const startY = viewportH * 0.9;
    const endY = viewportH * 0.5;

    const total = rect.height + (startY - endY);
    const traveled = startY - rect.top;

    let ratio = total > 0 ? traveled / total : 0;
    ratio = Math.max(0, Math.min(1, ratio));

    progress.style.height = (ratio * 100).toFixed(2) + "%";
  }

  // Reveal each item (and highlight its dot) once it's sufficiently visible
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
        }
      });
    },
    { threshold: 0.3, rootMargin: "0px 0px -10% 0px" }
  );

  items.forEach((item) => observer.observe(item));

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      updateProgress();
      ticking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  updateProgress();
})();
