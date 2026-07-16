// CASH REFUND Platform - Core JavaScript

// ===== THEME MANAGEMENT =====
const ThemeManager = {
  init() {
    const stored = localStorage.getItem('cr-theme') || 'light';
    this.apply(stored);
  },
  apply(theme) {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('cr-theme', theme);
    this.updateToggleIcons(theme);
  },
  toggle() {
    const current = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    this.apply(next);
  },
  updateToggleIcons(theme) {
    const sunSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
    const moonSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
    document.querySelectorAll('.theme-toggle-icon').forEach(el => {
      el.innerHTML = theme === 'dark' ? sunSVG : moonSVG;
    });
  }
};

// ===== NAVIGATION =====
const Nav = {
  init() {
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobile-menu');

    if (hamburger && mobileMenu) {
      hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('open');
        mobileMenu.classList.toggle('open');
      });
      mobileMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
          hamburger.classList.remove('open');
          mobileMenu.classList.remove('open');
        });
      });
    }

    document.querySelectorAll('.theme-toggle').forEach(btn => {
      btn.addEventListener('click', () => ThemeManager.toggle());
    });

    const path = window.location.pathname;
    const filename = path.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link').forEach(link => {
      const href = link.getAttribute('href');
      if (href === filename || (filename === 'index.html' && href === 'index.html') ||
          (filename === '' && href === 'index.html')) {
        link.style.color = 'var(--secondary)';
      }
    });

    // Hide full header on scroll, leaving only Submit Claim / Track Claim visible
    const navEl = document.querySelector('.nav');

    // Premium scroll-progress bar
    let progressBar = document.querySelector('.scroll-progress-bar');
    if (!progressBar) {
      progressBar = document.createElement('div');
      progressBar.className = 'scroll-progress-bar';
      document.body.appendChild(progressBar);
    }

    const SCROLL_THRESHOLD = 80;
    let ticking = false;
    const updateNavState = () => {
      if (navEl) {
        if (window.scrollY > SCROLL_THRESHOLD) {
          navEl.classList.add('nav-scrolled');
          if (hamburger && hamburger.classList.contains('open')) {
            hamburger.classList.remove('open');
            mobileMenu && mobileMenu.classList.remove('open');
          }
        } else {
          navEl.classList.remove('nav-scrolled');
        }
      }
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      progressBar.style.width = pct + '%';
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(updateNavState);
        ticking = true;
      }
    }, { passive: true });
    updateNavState();
  }
};

// ===== TOAST NOTIFICATIONS =====
const Toast = {
  container: null,
  init() {
    if (!document.getElementById('toast-container')) {
      this.container = document.createElement('div');
      this.container.id = 'toast-container';
      this.container.className = 'toast-container';
      document.body.appendChild(this.container);
    } else {
      this.container = document.getElementById('toast-container');
    }
  },
  show(message, type = 'success') {
    if (!this.container) this.init();
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const successIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--success);flex-shrink:0;"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
    const errorIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--destructive);flex-shrink:0;"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;
    const icon = type === 'success' ? successIcon : errorIcon;
    toast.innerHTML = `<span class="toast-icon">${icon}</span><span class="toast-message">${message}</span>`;
    this.container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  },
  success(msg) { this.show(msg, 'success'); },
  error(msg) { this.show(msg, 'error'); }
};

// ===== INTERSECTION OBSERVER ANIMATIONS =====
const AnimateOnScroll = {
  init() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('[data-animate]').forEach(el => observer.observe(el));
  }
};

// ===== ACCORDION =====
const Accordion = {
  init(container) {
    const triggers = (container || document).querySelectorAll('.accordion-trigger');
    triggers.forEach(trigger => {
      trigger.addEventListener('click', () => {
        const item = trigger.closest('.accordion-item');
        const isOpen = item.classList.contains('open');
        const parent = item.closest('.accordion') || trigger.closest('[data-accordion]') || item.parentElement;
        parent.querySelectorAll('.accordion-item.open').forEach(open => {
          open.classList.remove('open');
        });
        if (!isOpen) item.classList.add('open');
      });
    });
  }
};

// ===== TABS =====
const Tabs = {
  init(container) {
    const el = container || document;
    el.querySelectorAll('.tabs-list').forEach(tabsList => {
      tabsList.querySelectorAll('.tab-trigger').forEach(trigger => {
        trigger.addEventListener('click', () => {
          const target = trigger.dataset.tab;
          const parent = tabsList.closest('.tabs-wrapper') || tabsList.parentElement;
          parent.querySelectorAll('.tab-trigger').forEach(t => t.classList.remove('active'));
          parent.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
          trigger.classList.add('active');
          const content = parent.querySelector(`[data-tab-content="${target}"]`);
          if (content) content.classList.add('active');
        });
      });
    });
  }
};

// ===== COUNTER ANIMATION =====
const Counter = {
  animate(el, target, duration = 2000) {
    const start = 0;
    const step = target / (duration / 16);
    let current = start;
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      const formatted = this.format(current, el.dataset.format);
      el.textContent = formatted;
    }, 16);
  },
  format(num, fmt) {
    if (fmt === 'currency') return '$' + Math.round(num).toLocaleString();
    if (fmt === 'percent') return Math.round(num) + '%';
    if (fmt === 'plus') return Math.round(num).toLocaleString() + '+';
    return Math.round(num).toLocaleString();
  },
  initAll() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !entry.target.dataset.counted) {
          entry.target.dataset.counted = '1';
          const target = parseFloat(entry.target.dataset.target);
          this.animate(entry.target, target);
        }
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('[data-counter]').forEach(el => observer.observe(el));
  }
};

// ===== ROTATING TEXT =====
const RotatingText = {
  init(el, texts, duration = 4000) {
    if (!el || !texts.length) return;
    let index = 0;
    el.textContent = texts[0];
    setInterval(() => {
      index = (index + 1) % texts.length;
      el.style.opacity = '0';
      el.style.transform = 'translateY(-10px)';
      setTimeout(() => {
        el.textContent = texts[index];
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      }, 400);
    }, duration);
    el.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
  }
};

// ===== NAVIGATION HTML GENERATOR =====
function renderNav(activePage = '') {
  const moonSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
  const navItems = [
    { label: 'Home', href: 'index.html' },
    { label: 'Services', href: 'services.html' },
    { label: 'How It Works', href: 'how-it-works.html' },
    { label: 'Pricing', href: 'pricing.html' },
    { label: 'Blog', href: 'blog.html' },
    { label: 'FAQ', href: 'index.html#faq' },
    { label: 'Contact', href: 'contact.html' },
  ];
  return `
  <nav class="nav">
    <div class="container">
      <div class="nav-inner">
        <a href="index.html" class="nav-logo">
          <div class="nav-logo-icon">$</div>
          <span class="nav-logo-text">CASH REFUND</span>
        </a>
        <div class="nav-links">
          ${navItems.map(item => `<a href="${item.href}" class="nav-link${activePage === item.href ? ' active' : ''}">${item.label}</a>`).join('')}
        </div>
        <div class="nav-actions">
          <button class="theme-toggle" aria-label="Toggle theme">
            <span class="theme-toggle-icon">${moonSVG}</span>
          </button>
          <div class="nav-cta">
            <a href="submit-claim.html" class="btn btn-primary btn-sm">Submit Claim</a>
            <a href="track-claim.html" class="btn btn-outline btn-sm">Track Claim</a>
          </div>
          <button class="hamburger" id="hamburger" aria-label="Menu">
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
      <div class="mobile-menu" id="mobile-menu">
        ${navItems.map(item => `<a href="${item.href}" class="nav-link">${item.label}</a>`).join('')}
        <div class="mobile-menu-actions">
          <a href="submit-claim.html" class="btn btn-primary w-full" style="justify-content:center">Submit Claim</a>
          <a href="track-claim.html" class="btn btn-outline w-full" style="justify-content:center">Track Claim</a>
        </div>
      </div>
    </div>
  </nav>`;
}

// ===== FOOTER HTML GENERATOR =====
function renderFooter() {
  const mailSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;margin-top:2px;"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>`;
  const phoneSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;margin-top:2px;"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.5 2 2 0 0 1 3.6 1.32h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9a16 16 0 0 0 6 6l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21.5 16.92z"/></svg>`;
  const pinSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;margin-top:2px;"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`;
  const liSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>`;
  const xSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`;
  const fbSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>`;
  return `
  <footer class="footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <div class="footer-logo">
            <div class="footer-logo-icon">$</div>
            <span class="footer-logo-text">CASH REFUND</span>
          </div>
          <p class="footer-desc">Recover every dollar you deserve with our enterprise-grade refund management platform.</p>
          <div class="footer-socials">
            <a href="#" class="footer-social" title="LinkedIn" aria-label="LinkedIn">${liSVG}</a>
            <a href="#" class="footer-social" title="X / Twitter" aria-label="X / Twitter">${xSVG}</a>
            <a href="#" class="footer-social" title="Facebook" aria-label="Facebook">${fbSVG}</a>
          </div>
        </div>
        <div>
          <h4 class="footer-heading">Services</h4>
          <ul class="footer-links">
            <li><a href="#">Shipment Refunds</a></li>
            <li><a href="#">Lost Packages</a></li>
            <li><a href="#">Return Management</a></li>
            <li><a href="#">Enterprise Solutions</a></li>
          </ul>
        </div>
        <div>
          <h4 class="footer-heading">Resources</h4>
          <ul class="footer-links">
            <li><a href="blog.html">Blog</a></li>
            <li><a href="index.html#faq">FAQ</a></li>
            <li><a href="#">Help Center</a></li>
            <li><a href="#">Documentation</a></li>
          </ul>
        </div>
        <div>
          <h4 class="footer-heading">Contact</h4>
          <div class="footer-contact-item">${mailSVG} support@cashrefund.com</div>
          <div class="footer-contact-item">${phoneSVG} +1 (555) 123-4567</div>
          <div class="footer-contact-item">${pinSVG} 123 Business Ave, New York, NY 10001</div>
        </div>
      </div>
      <div class="footer-newsletter">
        <h4>Subscribe to our newsletter</h4>
        <p>Get updates on refund recovery tips and industry news.</p>
        <div class="footer-newsletter-form">
          <input type="email" placeholder="your@email.com" />
          <button class="btn" onclick="Toast.success('Subscribed successfully!')">Subscribe</button>
        </div>
      </div>
      <div class="footer-bottom">
        <p>&copy; 2026 CASH REFUND. All rights reserved.</p>
        <div class="footer-legal">
          <a href="privacy.html">Privacy Policy</a>
          <a href="terms.html">Terms &amp; Conditions</a>
          <a href="#">Cookie Policy</a>
        </div>
      </div>
    </div>
  </footer>`;
}

// ===== INIT ON LOAD =====
document.addEventListener('DOMContentLoaded', () => {
  ThemeManager.init();
  Nav.init();
  Toast.init();
  AnimateOnScroll.init();
  Accordion.init();
  Tabs.init();
  Counter.initAll();
  MagneticHeading.initAll();
  RevealHeading.initAll();
});

// Rebuild letter-based heading effects after a language change re-writes the text
document.addEventListener('cr:languagechange', () => {
  document.querySelectorAll('[data-magnetic-heading]').forEach(span => { delete span.dataset.magneticReady; });
  document.querySelectorAll('[data-reveal-heading]').forEach(span => { delete span.dataset.revealReady; });
  MagneticHeading.initAll();
  RevealHeading.initAll();
});

// ===== MAGNETIC TEXT HEADING (cursor-follow circle reveal) =====
const MagneticHeading = {
  initAll() {
    document.querySelectorAll('[data-magnetic-heading]').forEach(span => this.setup(span));
  },
  setup(span) {
    if (span.dataset.magneticReady) return;
    span.dataset.magneticReady = '1';

    const text = span.textContent;
    const wrap = document.createElement('span');
    wrap.className = 'magnetic-heading';

    const base = document.createElement('span');
    base.className = 'magnetic-base';
    base.textContent = text;

    const circle = document.createElement('span');
    circle.className = 'magnetic-circle';
    const inner = document.createElement('span');
    inner.className = 'magnetic-circle-inner';
    const innerText = document.createElement('span');
    innerText.textContent = text;
    inner.appendChild(innerText);
    circle.appendChild(inner);

    wrap.appendChild(base);
    wrap.appendChild(circle);
    span.innerHTML = '';
    span.appendChild(wrap);

    let mouseX = 0, mouseY = 0, curX = 0, curY = 0, raf = null;
    const lerp = (a, b, t) => a + (b - a) * t;

    const animate = () => {
      curX = lerp(curX, mouseX, 0.15);
      curY = lerp(curY, mouseY, 0.15);
      circle.style.transform = `translate(${curX}px, ${curY}px) translate(-50%, -50%)`;
      inner.style.transform = `translate(${-curX}px, ${-curY}px) translate(-50%, -50%)`;
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    wrap.addEventListener('mouseenter', (e) => {
      const rect = wrap.getBoundingClientRect();
      mouseX = curX = e.clientX - rect.left;
      mouseY = curY = e.clientY - rect.top;
      wrap.classList.add('is-hovered');
    });
    wrap.addEventListener('mousemove', (e) => {
      const rect = wrap.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    });
    wrap.addEventListener('mouseleave', () => {
      wrap.classList.remove('is-hovered');
    });
  }
};

// ===== REVEAL TEXT HEADING (spring-in letters + photo reveal + color sweep) =====
const RevealHeading = {
  initAll() {
    document.querySelectorAll('[data-reveal-heading]').forEach(span => this.setup(span));
  },
  setup(span) {
    if (span.dataset.revealReady) return;
    span.dataset.revealReady = '1';

    const text = span.textContent;
    let images = [];
    try { images = JSON.parse(span.dataset.revealImages || '[]'); } catch (e) { images = []; }

    const wrap = document.createElement('span');
    wrap.className = 'reveal-heading';

    const letterDelay = 0.08;
    const overlayDelay = 0.05;
    const overlayDuration = 400;
    const springDuration = 500;

    const letterEls = [];
    [...text].forEach((ch, i) => {
      const letterWrap = document.createElement('span');
      letterWrap.className = 'reveal-letter';
      letterWrap.style.transitionDelay = (i * letterDelay) + 's';

      const base = document.createElement('span');
      base.className = 'reveal-letter-base';
      base.textContent = ch === ' ' ? '\u00A0' : ch;

      const imgLayer = document.createElement('span');
      imgLayer.className = 'reveal-letter-image';
      imgLayer.textContent = ch === ' ' ? '\u00A0' : ch;
      if (images.length) {
        imgLayer.style.backgroundImage = `url('${images[i % images.length]}')`;
      }

      const sweep = document.createElement('span');
      sweep.className = 'reveal-letter-sweep';
      sweep.textContent = ch === ' ' ? '\u00A0' : ch;

      letterWrap.appendChild(base);
      letterWrap.appendChild(imgLayer);
      letterWrap.appendChild(sweep);
      wrap.appendChild(letterWrap);
      letterEls.push({ letterWrap, sweep });
    });

    span.innerHTML = '';
    span.appendChild(wrap);

    // Trigger spring-in once the heading scrolls into view
    const triggerReveal = () => {
      if (wrap.classList.contains('reveal-in')) return;
      wrap.classList.add('reveal-in');

      const lastLetterDelay = Math.max(0, (text.length - 1) * letterDelay);
      const totalDelay = (lastLetterDelay * 1000) + springDuration;

      setTimeout(() => {
        letterEls.forEach(({ sweep }, i) => {
          setTimeout(() => {
            sweep.classList.add('sweep-play');
          }, i * overlayDelay * 1000);
        });
      }, totalDelay);
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          triggerReveal();
          observer.disconnect();
        }
      });
    }, { threshold: 0.4 });
    observer.observe(span);
  }
};
