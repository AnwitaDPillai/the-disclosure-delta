/**
 * The Disclosure Delta — Core data loader & shared helpers.
 * No framework, no bundler.
 */
(function (global) {
  'use strict';

  const RELATION_MAP = {
    corroborates: { glyph: 'C', label: 'Corroborates' },
    qualifies: { glyph: 'Q', label: 'Qualifies' },
    different_specificity: { glyph: 'S', label: 'Different specificity' },
    different_definition: { glyph: 'D', label: 'Different definition' },
    different_stage: { glyph: 'T', label: 'Different stage' },
    different_confidence: { glyph: 'K', label: 'Different confidence' },
    contradicts: { glyph: 'X', label: 'Contradicts' },
    not_comparable: { glyph: 'N', label: 'Not comparable' },
    unresolved: { glyph: 'U', label: 'Unresolved' }
  };

  function escapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatLabel(value) {
    if (!value) return '';
    return String(value).replace(/_/g, ' ')
      .replace(/\bgoal directed\b/i, 'goal-directed')
      .replace(/\bsemi autonomous\b/i, 'semi-autonomous')
      .replace(/\bself report\b/i, 'self-report')
      .replace(/\bthird party\b/i, 'third-party')
      .replace(/^[a-z]/, (letter) => letter.toUpperCase());
  }

  /**
   * Non-negotiable: every visible claim must have verbatim_quote and url.
   * Otherwise render [unverified — withheld].
   */
  function isClaimVerified(claim, source) {
    if (!claim || !claim.verbatim_quote || !String(claim.verbatim_quote).trim()) {
      return false;
    }
    const url = (source && source.url) || claim.url || '';
    return Boolean(String(url).trim());
  }

  function formatClaimQuote(claim, source) {
    if (!isClaimVerified(claim, source)) {
      return '[unverified — withheld]';
    }
    return claim.verbatim_quote;
  }

  function renderEmptyState(container, message) {
    if (!container) return;
    const text = message || 'No records published in this edition.';
    container.innerHTML = '<p class="empty-state">' + escapeHTML(text) + '</p>';
  }

  async function loadData() {
    const res = await fetch('data/data.json', { cache: 'no-store' });
    if (!res.ok) {
      throw new Error('Failed to load data/data.json (' + res.status + ')');
    }
    const data = await res.json();
    return {
      incidents: Array.isArray(data.incidents) ? data.incidents : [],
      sources: Array.isArray(data.sources) ? data.sources : [],
      claims: Array.isArray(data.claims) ? data.claims : [],
      relationships: Array.isArray(data.relationships) ? data.relationships : []
    };
  }

  function prefersReducedMotion() {
    return global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function initCitationRailSpy() {
    const railLinks = Array.from(document.querySelectorAll('.citation-rail .rail-item[href^="#"]'));
    if (!railLinks.length || !('IntersectionObserver' in global)) return;

    const sectionMap = new Map();
    railLinks.forEach((link) => {
      const id = link.getAttribute('href').slice(1);
      const sec = document.getElementById(id);
      if (sec) sectionMap.set(sec, link);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            railLinks.forEach((l) => l.classList.remove('is-active'));
            const activeLink = sectionMap.get(entry.target);
            if (activeLink) activeLink.classList.add('is-active');
          }
        });
      },
      { rootMargin: '-20% 0px -70% 0px', threshold: 0 }
    );

    sectionMap.forEach((_, sec) => observer.observe(sec));
  }

  function updateSignatureBlock(data) {
    const el = document.getElementById('signature-counts');
    if (!el || !data) return;
    el.innerHTML =
      '<span>INCIDENTS <strong>' + data.incidents.length + '</strong></span>' +
      '<span>SOURCES <strong>' + data.sources.length + '</strong></span>' +
      '<span>CLAIMS <strong>' + data.claims.length + '</strong></span>' +
      '<span>RELATIONSHIPS <strong>' + data.relationships.length + '</strong></span>';
  }

  let drawerReturnFocus = null;

  function openDrawerContent(content, trigger) {
    const drawer = document.getElementById('exhibit-drawer');
    const body = drawer && drawer.querySelector('.exhibit-drawer-body');
    if (!drawer || !body) return false;

    drawerReturnFocus = trigger || document.activeElement;
    body.innerHTML = content;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    const closeBtn = drawer.querySelector('[data-drawer-close]');
    if (closeBtn) closeBtn.focus();
    return true;
  }

  function closeExhibitDrawer() {
    const drawer = document.getElementById('exhibit-drawer');
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    if (drawerReturnFocus && typeof drawerReturnFocus.focus === 'function') drawerReturnFocus.focus();
    drawerReturnFocus = null;
  }

  function initExhibitDrawer() {
    const drawer = document.getElementById('exhibit-drawer');
    if (!drawer) return;
    const closeBtn = drawer.querySelector('[data-drawer-close]');

    if (closeBtn) closeBtn.addEventListener('click', closeExhibitDrawer);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) closeExhibitDrawer();
    });

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.exhibit-stamp[data-exhibit-title]');
      if (!btn) return;
      const title = btn.dataset.exhibitTitle || '';
      const meta = btn.dataset.exhibitMeta || '';
      const quote = btn.dataset.exhibitQuote || '';
      const url = btn.dataset.exhibitUrl || '';
      openDrawerContent(
        '<p class="marginalia-section-label">EXHIBIT</p>' +
        '<p class="marginalia-title">' + escapeHTML(title) + '</p>' +
        '<p class="mono-quiet">' + escapeHTML(meta) + '</p>' +
        '<blockquote class="marginalia-quote">' + escapeHTML(quote) + '</blockquote>' +
        (url ? '<p><a href="' + escapeHTML(url) + '" target="_blank" rel="noopener">Read original source →</a></p>' : ''),
        btn
      );
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initCitationRailSpy();
      initExhibitDrawer();
      loadData().then(updateSignatureBlock).catch(() => {});
    });
  } else {
    initCitationRailSpy();
    initExhibitDrawer();
    loadData().then(updateSignatureBlock).catch(() => {});
  }

  global.DeltaApp = {
    RELATION_MAP: RELATION_MAP,
    escapeHTML: escapeHTML,
    formatLabel: formatLabel,
    isClaimVerified: isClaimVerified,
    formatClaimQuote: formatClaimQuote,
    renderEmptyState: renderEmptyState,
    loadData: loadData,
    prefersReducedMotion: prefersReducedMotion,
    openDrawer: openDrawerContent
  };
})(window);
