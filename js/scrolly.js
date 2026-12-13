/**
 * Scrollytelling 4-step clip-path reveal for index.html.
 * Triggered by IntersectionObserver at 0/25/50/75% of the pinned container.
 */
(function () {
  'use strict';

  const section = document.querySelector('.scrolly-section');
  if (!section) return;

  const steps = Array.from(section.querySelectorAll('.scrolly-step'));
  const resolveEl = section.querySelector('.scrolly-resolve');
  const reduced = window.DeltaApp && window.DeltaApp.prefersReducedMotion();

  if (reduced || !('IntersectionObserver' in window)) {
    steps.forEach((s) => s.classList.add('is-visible'));
    if (resolveEl) resolveEl.classList.add('is-visible');
    return;
  }

  // Create 4 sentinel markers at 0%, 15%, 30%, 45% of the scrolly section
  const thresholds = [0, 0.15, 0.3, 0.45];
  thresholds.forEach((pct, idx) => {
    const sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.position = 'absolute';
    sentinel.style.top = (pct * 100) + '%';
    sentinel.style.left = '0';
    sentinel.style.width = '1px';
    sentinel.style.height = '1px';
    sentinel.style.pointerEvents = 'none';
    section.appendChild(sentinel);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
            if (steps[idx]) {
              steps[idx].classList.add('is-visible');
            }
            if (idx === steps.length - 1 && resolveEl) {
              resolveEl.classList.add('is-visible');
            }
          }
        });
      },
      { threshold: 0 }
    );
    observer.observe(sentinel);
  });
})();
