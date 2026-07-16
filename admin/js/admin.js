// CASH REFUND Admin Panel — Core JS v2 (backtick-safe)

// Pre-defined SVG icons as plain strings (no backticks)
var ADMIN_ICONS = {
  moon:      '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
  sun:       '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>',
  menu:      '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
  dashboard: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
  claims:    '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
  customers: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  emails:    '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>',
  tickets:   '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v2z"/></svg>',
  analytics: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
  blog:      '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
  settings:  '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  viewsite:  '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
  logout:    '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
  success:   '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--success);flex-shrink:0;"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
  error:     '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--destructive);flex-shrink:0;"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
};

// ── i18n helper ───────────────────────────────────────────────────────
function adminT(key, fallback) {
  return (typeof I18n !== 'undefined') ? I18n.t(key) : (fallback || key);
}

// ── THEME ─────────────────────────────────────────────────────────────
var ThemeManager = {
  init: function() {
    var stored = localStorage.getItem('cr-admin-theme') || 'light';
    this.apply(stored);
  },
  apply: function(theme) {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('cr-admin-theme', theme);
    var icon = theme === 'dark' ? ADMIN_ICONS.sun : ADMIN_ICONS.moon;
    document.querySelectorAll('.theme-icon').forEach(function(el) { el.innerHTML = icon; });
  },
  toggle: function() {
    var isDark = document.documentElement.classList.contains('dark');
    this.apply(isDark ? 'light' : 'dark');
  }
};

// ── TOAST ─────────────────────────────────────────────────────────────
var Toast = {
  container: null,
  init: function() {
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.className = 'toast-container';
      document.body.appendChild(this.container);
    }
  },
  show: function(msg, type) {
    type = type || 'success';
    if (!this.container) this.init();
    var t = document.createElement('div');
    t.className = 'toast ' + type;
    t.innerHTML = '<span>' + (type === 'success' ? ADMIN_ICONS.success : ADMIN_ICONS.error) + '</span>' +
                  '<span style="font-size:0.875rem;font-weight:500;">' + msg + '</span>';
    this.container.appendChild(t);
    var self = this;
    setTimeout(function() {
      t.style.transition = 'all 0.3s ease';
      t.style.opacity = '0';
      t.style.transform = 'translateX(100%)';
      setTimeout(function() { t.remove(); }, 300);
    }, 3500);
  },
  success: function(msg) { this.show(msg, 'success'); },
  error:   function(msg) { this.show(msg, 'error'); }
};

// ── SIDEBAR ───────────────────────────────────────────────────────────
var Sidebar = {
  el: null,
  collapsed: false,
  init: function() {
    this.el = document.getElementById('sidebar');
    var self = this;
    var toggleBtn = document.getElementById('sidebar-toggle');
    var overlay   = document.getElementById('sidebar-overlay');
    var mobileBtn = document.getElementById('mobile-menu-btn');

    if (toggleBtn) toggleBtn.addEventListener('click', function() { self.toggleCollapse(); });
    if (mobileBtn) mobileBtn.addEventListener('click', function() { self.openMobile(); });
    if (overlay)   overlay.addEventListener('click',   function() { self.closeMobile(); });

    var page = window.location.pathname.split('/').pop() || 'admin-dashboard.html';
    document.querySelectorAll('.nav-item[data-page]').forEach(function(item) {
      if (item.dataset.page === page) item.classList.add('active');
    });
  },
  toggleCollapse: function() {
    this.collapsed = !this.collapsed;
    if (this.el) this.el.classList.toggle('collapsed', this.collapsed);
  },
  openMobile: function() {
    if (this.el) this.el.classList.add('mobile-open');
    var ov = document.getElementById('sidebar-overlay');
    if (ov) ov.classList.add('open');
  },
  closeMobile: function() {
    if (this.el) this.el.classList.remove('mobile-open');
    var ov = document.getElementById('sidebar-overlay');
    if (ov) ov.classList.remove('open');
  }
};

// ── DROPDOWN ─────────────────────────────────────────────────────────
var Dropdown = {
  init: function() {
    document.addEventListener('click', function(e) {
      var trigger = e.target.closest('[data-dropdown-trigger]');
      if (trigger) {
        e.stopPropagation();
        var menuId = trigger.dataset.dropdownTrigger;
        var menu = document.getElementById(menuId);
        if (menu) {
          document.querySelectorAll('.dropdown-menu.open').forEach(function(m) {
            if (m !== menu) m.classList.remove('open');
          });
          menu.classList.toggle('open');
        }
      } else {
        document.querySelectorAll('.dropdown-menu.open').forEach(function(m) { m.classList.remove('open'); });
      }
    });
  }
};

// ── TABS ──────────────────────────────────────────────────────────────
var Tabs = {
  init: function(container) {
    var el = container || document;
    el.querySelectorAll('.tab-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var tab    = btn.dataset.tab;
        var parent = btn.closest('.tabs-container') || btn.parentElement.parentElement;
        parent.querySelectorAll('.tab-btn').forEach(function(b) { b.classList.remove('active'); });
        parent.querySelectorAll('.tab-panel').forEach(function(p) { p.classList.remove('active'); });
        btn.classList.add('active');
        var panel = parent.querySelector('[data-panel="' + tab + '"]');
        if (panel) panel.classList.add('active');
      });
    });
  }
};

// ── MODAL ─────────────────────────────────────────────────────────────
var Modal = {
  open: function(id) {
    var el = document.getElementById(id);
    if (el) el.classList.add('open');
  },
  close: function(id) {
    var el = document.getElementById(id);
    if (el) el.classList.remove('open');
  },
  init: function() {
    document.querySelectorAll('[data-modal-close]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var modal = btn.closest('.modal-overlay');
        if (modal) modal.classList.remove('open');
      });
    });
    document.querySelectorAll('.modal-overlay').forEach(function(overlay) {
      overlay.addEventListener('click', function(e) {
        if (e.target === overlay) overlay.classList.remove('open');
      });
    });
  }
};

// ── PAGINATION ────────────────────────────────────────────────────────
var Pagination = {
  create: function(containerId, items, perPage, renderFn) {
    var currentPage = 1;

    function render() {
      var start      = (currentPage - 1) * perPage;
      var end        = start + perPage;
      var pageItems  = items.slice(start, end);
      var totalPages = Math.ceil(items.length / perPage);

      renderFn(pageItems, currentPage, items.length);

      var paginationEl = document.getElementById(containerId + '-pagination');
      if (!paginationEl) return;

      var from = items.length === 0 ? 0 : start + 1;
      var to   = Math.min(end, items.length);
      var info = adminT('admin.showing','Showing') + ' ' + from + '\u2013' + to + ' ' + adminT('admin.of','of') + ' ' + items.length;

      // Build page buttons
      var btnHtml = '';
      var maxPages = Math.min(totalPages, 7);
      for (var p = 1; p <= maxPages; p++) {
        btnHtml += '<button class="page-btn' + (p === currentPage ? ' active' : '') + '" data-page="' + p + '">' + p + '</button>';
      }

      paginationEl.innerHTML =
        '<div class="pagination">' +
          '<span class="pagination-info">' + info + '</span>' +
          '<div class="pagination-btns">' +
            '<button class="page-btn prev-btn"' + (currentPage === 1 ? ' disabled' : '') + '>&lsaquo;</button>' +
            btnHtml +
            '<button class="page-btn next-btn"' + (currentPage >= totalPages || totalPages === 0 ? ' disabled' : '') + '>&rsaquo;</button>' +
          '</div>' +
        '</div>';

      // Bind pagination clicks
      paginationEl.querySelector('.prev-btn').addEventListener('click', function() {
        if (currentPage > 1) { currentPage--; render(); }
      });
      paginationEl.querySelector('.next-btn').addEventListener('click', function() {
        if (currentPage < totalPages) { currentPage++; render(); }
      });
      paginationEl.querySelectorAll('.page-btn[data-page]').forEach(function(btn) {
        btn.addEventListener('click', function() {
          currentPage = parseInt(btn.dataset.page, 10);
          render();
        });
      });
    }

    render();
    return { refresh: render };
  }
};

// ── SIDEBAR HTML (string concatenation — no nested backticks) ─────────
function renderSidebar(activePage) {
  var items = [
    { href: 'admin-dashboard.html', icon: ADMIN_ICONS.dashboard, labelKey: 'admin.dashboard' },
    { href: 'admin-claims.html',    icon: ADMIN_ICONS.claims,    labelKey: 'admin.claims'    },
    { href: 'admin-customers.html', icon: ADMIN_ICONS.customers, labelKey: 'admin.customers' },
    { href: 'admin-emails.html',    icon: ADMIN_ICONS.emails,    labelKey: 'admin.emails'    },
    { href: 'admin-tickets.html',   icon: ADMIN_ICONS.tickets,   labelKey: 'admin.tickets'   },
    { href: 'admin-analytics.html', icon: ADMIN_ICONS.analytics, labelKey: 'admin.analytics' },
    { href: 'admin-blog.html',      icon: ADMIN_ICONS.blog,      labelKey: 'admin.blog'      },
    { href: 'admin-settings.html',  icon: ADMIN_ICONS.settings,  labelKey: 'admin.settings'  },
  ];

  var navItems = '';
  items.forEach(function(item) {
    var isActive = (activePage === item.href) ? ' active' : '';
    navItems += (
      '<a href="' + item.href + '" class="nav-item' + isActive + '" data-page="' + item.href + '">' +
        '<span class="nav-icon">' + item.icon + '</span>' +
        '<span class="nav-label" data-i18n="' + item.labelKey + '">' + adminT(item.labelKey) + '</span>' +
      '</a>'
    );
  });

  var LOGO_MARK = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.3a7.5 7.5 0 1 1 2.5 5.6"/><path d="M4.2 16.6v-4.3h4.3"/></svg>';

  return (
    '<div class="sidebar-overlay" id="sidebar-overlay"></div>' +
    '<aside class="sidebar" id="sidebar">' +
      '<div class="sidebar-header">' +
        '<div class="sidebar-logo-icon">' + LOGO_MARK + '</div>' +
        '<div class="sidebar-logo-info">' +
          '<span class="sidebar-logo-text">CASH REFUND</span>' +
          '<span class="sidebar-logo-sub" data-i18n="admin.panel">' + adminT('admin.panel') + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="sidebar-section-label">MAIN</div>' +
      '<nav class="sidebar-nav" role="navigation">' + navItems + '</nav>' +
      '<div class="sidebar-footer">' +
        '<div class="sidebar-footer-divider"></div>' +
        '<a href="../main/index.html" class="nav-item sidebar-footer-item" target="_blank" rel="noopener">' +
          '<span class="nav-icon">' + ADMIN_ICONS.viewsite + '</span>' +
          '<span class="nav-label" data-i18n="admin.view.site">' + adminT('admin.view.site') + '</span>' +
        '</a>' +
        '<button class="nav-item sidebar-footer-item sidebar-logout-btn" onclick="adminLogout()">' +
          '<span class="nav-icon">' + ADMIN_ICONS.logout + '</span>' +
          '<span class="nav-label" data-i18n="btn.logout">' + adminT('btn.logout') + '</span>' +
        '</button>' +
      '</div>' +
    '</aside>'
  );
}

// ── TOPBAR HTML ───────────────────────────────────────────────────────
function renderTopbar(title) {
  return (
    '<div class="topbar">' +
      '<div class="topbar-left">' +
        '<button class="icon-btn" id="mobile-menu-btn" aria-label="Open menu" style="display:none;">' + ADMIN_ICONS.menu + '</button>' +
        '<button class="icon-btn" id="sidebar-toggle" title="Toggle sidebar" aria-label="Toggle sidebar">' + ADMIN_ICONS.menu + '</button>' +
        '<span class="topbar-title" data-i18n="admin.panel">' + adminT('admin.panel') + '</span>' +
      '</div>' +
      '<div class="topbar-right">' +
        '<button class="icon-btn" onclick="ThemeManager.toggle()" title="Toggle theme" aria-label="Toggle theme">' +
          '<span class="theme-icon">' + ADMIN_ICONS.moon + '</span>' +
        '</button>' +
      '</div>' +
    '</div>'
  );
}

// ── AUTH ──────────────────────────────────────────────────────────────
function adminLogout() {
  if (confirm(adminT('msg.confirm.logout', 'Are you sure you want to log out?'))) {
    sessionStorage.removeItem('admin-authenticated');
    window.location.href = 'admin-login.html';
  }
}

function checkAdminAuth() {
  if (!sessionStorage.getItem('admin-authenticated')) {
    window.location.href = 'admin-login.html';
    return false;
  }
  return true;
}

// ── DOMContentLoaded INIT ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function() {
  ThemeManager.init();
  Toast.init();
  Dropdown.init();
  Modal.init();
  Tabs.init();

  // Sidebar.init() is called after renderSidebar() injects the HTML
  // so pages that use renderSidebar call Sidebar.init() themselves

  // Mobile menu visibility
  if (window.innerWidth <= 768) {
    var mobileBtn = document.getElementById('mobile-menu-btn');
    if (mobileBtn) mobileBtn.style.display = 'flex';
  }

  // Re-translate on language change
  document.addEventListener('cr:languagechange', function() {
    document.querySelectorAll('[data-i18n]').forEach(function(el) {
      if (typeof I18n !== 'undefined') el.textContent = I18n.t(el.dataset.i18n);
    });
  });
});
