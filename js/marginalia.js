/**
 * Marginalia controller — renders source claims or explicit comparisons between claims.
 */
(function (global) {
  'use strict';

  const { escapeHTML, formatLabel, prefersReducedMotion } = global.DeltaApp;

  function Marginalia(asideEl) {
    this.aside = asideEl;
    this.bodyEl = asideEl ? asideEl.querySelector('.marginalia-body') : null;
  }

  function sourceDetails(claim) {
    return '<p class="mono-quiet">' + escapeHTML(claim.sourcePublisher || '') +
      (claim.sourceDate ? ' · ' + escapeHTML(claim.sourceDate) : '') +
      (claim.evidenceStatus ? ' · Evidence: ' + escapeHTML(formatLabel(claim.evidenceStatus)) : '') +
      (claim.confidence ? ' · Confidence: ' + escapeHTML(formatLabel(claim.confidence)) : '') +
      '</p>' +
      (claim.url ? '<p><a href="' + escapeHTML(claim.url) + '" target="_blank" rel="noopener">Read original source →</a></p>' : '');
  }

  function renderClaim(claim) {
    return '<p class="marginalia-section-label">CLAIM ' + escapeHTML(claim.claimId || '') + '</p>' +
      '<p class="marginalia-title">' + escapeHTML(claim.incidentTitle || '') + '</p>' +
      (claim.claimType ? '<p class="mono-quiet">' + escapeHTML(formatLabel(claim.claimType)) + '</p>' : '') +
      '<blockquote class="marginalia-quote">' + escapeHTML(claim.quote || '[unverified — withheld]') + '</blockquote>' +
      (claim.assessment ? '<p>' + escapeHTML(claim.assessment) + '</p>' : '') +
      sourceDetails(claim);
  }

  function renderRecord(record) {
    if (record.kind === 'relationship') {
      const comparedClaims = (record.claims || []).map((claim) =>
        '<div class="compared-claim">' +
          '<p class="marginalia-section-label">CLAIM ' + escapeHTML(claim.claimId || '') + '</p>' +
          '<blockquote class="marginalia-quote">' + escapeHTML(claim.quote || '[unverified — withheld]') + '</blockquote>' +
          sourceDetails(claim) +
        '</div>'
      ).join('');
      return '<p class="marginalia-section-label">CLAIM COMPARISON</p>' +
        '<p class="marginalia-title">' + escapeHTML(record.incidentTitle || '') + '</p>' +
        '<p class="marginalia-rel">' + escapeHTML(record.relationLabel || '') + '</p>' +
        '<p class="marginalia-section-label">WHY THESE CLAIMS ARE LINKED</p>' +
        '<p>' + escapeHTML(record.rationale || '') + '</p>' +
        comparedClaims;
    }

    return renderClaim(record);
  }

  Marginalia.prototype.update = function (record) {
    if (!this.bodyEl || !record) return;

    const applyContent = () => {
      this.bodyEl.innerHTML = renderRecord(record);
    };

    if (prefersReducedMotion()) {
      applyContent();
      return;
    }

    this.bodyEl.classList.add('is-updating');
    global.setTimeout(() => {
      applyContent();
      this.bodyEl.classList.remove('is-updating');
    }, 100);
  };

  Marginalia.renderRecord = renderRecord;
  global.DeltaMarginalia = Marginalia;
})(window);
