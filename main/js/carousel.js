/**
 * Lightweight auto-playing carousel. No dependencies.
 * Usage: Carousel.init(containerEl, { perView: {base:1, md:2, lg:3}, interval: 5000 })
 * Expects markup:
 *   <div class="carousel">
 *     <div class="carousel-viewport"><div class="carousel-track">...slides...</div></div>
 *     <div class="carousel-controls">
 *       <button class="carousel-arrow" data-dir="-1">‹</button>
 *       <div class="carousel-dots"></div>
 *       <button class="carousel-arrow" data-dir="1">›</button>
 *     </div>
 *   </div>
 */
const Carousel = (function () {
  function init(root, opts) {
    if (!root) return null;
    const track = root.querySelector('.carousel-track');
    const slides = Array.from(track.children);
    const dotsWrap = root.querySelector('.carousel-dots');
    const prevBtn = root.querySelector('.carousel-arrow[data-dir="-1"]');
    const nextBtn = root.querySelector('.carousel-arrow[data-dir="1"]');
    const interval = (opts && opts.interval) || 5000;
    const perView = (opts && opts.perView) || { base: 1, md: 1, lg: 1 };

    let current = 0;
    let timer = null;
    let visibleCount = 1;
    let maxIndex = 0;

    function getVisibleCount() {
      const w = window.innerWidth;
      if (w >= 1024) return perView.lg;
      if (w >= 768) return perView.md;
      return perView.base;
    }

    function applySlideClasses() {
      visibleCount = getVisibleCount();
      slides.forEach((s) => {
        s.classList.remove('per-2', 'per-3');
        if (visibleCount === 2) s.classList.add('per-2');
        if (visibleCount === 3) s.classList.add('per-3');
      });
      maxIndex = Math.max(0, slides.length - visibleCount);
      if (current > maxIndex) current = maxIndex;
    }

    function buildDots() {
      if (!dotsWrap) return;
      dotsWrap.innerHTML = '';
      const dotCount = maxIndex + 1;
      for (let i = 0; i < dotCount; i++) {
        const dot = document.createElement('button');
        dot.className = 'carousel-dot' + (i === current ? ' active' : '');
        dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
        dot.addEventListener('click', () => goTo(i, true));
        dotsWrap.appendChild(dot);
      }
    }

    function updateDots() {
      if (!dotsWrap) return;
      Array.from(dotsWrap.children).forEach((d, i) => {
        d.classList.toggle('active', i === current);
      });
    }

    function render() {
      const slideWidth = 100 / visibleCount;
      track.style.transform = `translateX(-${current * slideWidth}%)`;
      updateDots();
    }

    function goTo(index, userInitiated) {
      current = Math.max(0, Math.min(maxIndex, index));
      render();
      if (userInitiated) restartAutoplay();
    }

    function next() {
      current = current >= maxIndex ? 0 : current + 1;
      render();
    }

    function prev() {
      current = current <= 0 ? maxIndex : current - 1;
      render();
    }

    function startAutoplay() {
      stopAutoplay();
      if (maxIndex === 0) return;
      timer = setInterval(next, interval);
    }

    function stopAutoplay() {
      if (timer) clearInterval(timer);
      timer = null;
    }

    function restartAutoplay() {
      startAutoplay();
    }

    nextBtn && nextBtn.addEventListener('click', () => { next(); restartAutoplay(); });
    prevBtn && prevBtn.addEventListener('click', () => { prev(); restartAutoplay(); });

    root.addEventListener('mouseenter', stopAutoplay);
    root.addEventListener('mouseleave', startAutoplay);
    root.addEventListener('touchstart', stopAutoplay, { passive: true });

    // Basic swipe support
    let touchStartX = 0;
    track.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) {
        if (dx < 0) next(); else prev();
        restartAutoplay();
      } else {
        startAutoplay();
      }
    }, { passive: true });

    window.addEventListener('resize', () => {
      applySlideClasses();
      buildDots();
      render();
    });

    applySlideClasses();
    buildDots();
    render();
    startAutoplay();

    return { goTo, next, prev, refresh: () => { applySlideClasses(); buildDots(); render(); } };
  }

  return { init };
})();
