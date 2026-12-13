/**
 * Timeline renderer for incident.html.
 */
(function (global) {
  'use strict';

  const {
    RELATION_MAP,
    escapeHTML,
    formatLabel,
    formatClaimQuote,
    renderEmptyState,
    prefersReducedMotion
  } = global.DeltaApp;

  function renderIncidentPage(rootEl, data, incidentId) {
    if (!rootEl) return;

    const incident = data.incidents.find((i) => i.id === incidentId);
    if (!incident) {
      renderEmptyState(rootEl, 'No records published in this edition.');
      return;
    }

    const incSources = data.sources.filter((s) => s.incident_id === incident.id);
    const sourceById = new Map(incSources.map((s) => [s.id, s]));
    const incClaims = data.claims
      .filter((c) => c.incident_id === incident.id)
      .sort((a, b) => String(a.date_made || '').localeCompare(String(b.date_made || '')));
    const claimById = new Map(incClaims.map((c) => [c.id, c]));

    const incRels = data.relationships.filter(
      (r) => claimById.has(r.claim_a_id) && claimById.has(r.claim_b_id)
    );

    const primaryClaim = incClaims[0];
    const primaryCls = (primaryClaim && primaryClaim.classification) || {};
    const lastReviewed = incRels[0] ? incRels[0].date_assessed : incident.date_end || incident.date_start || '—';

    let html =
      '<h2>' + escapeHTML(incident.title || incident.id) + '</h2>' +
      '<p class="standfirst">' + escapeHTML(incident.short_summary || '') + '</p>' +
      '<p>' + escapeHTML(incident.neutral_summary || '') + '</p>' +
      '<div class="meta-rail">' +
        '<div><div class="mono-quiet small-caps">INCIDENT ID</div><div>' + escapeHTML(incident.id) + '</div></div>' +
        '<div><div class="mono-quiet small-caps">EVENT DATE</div><div>' +
          escapeHTML(incident.event_date || incident.date_start || '—') + '</div></div>' +
        '<div><div class="mono-quiet small-caps">SOURCES REVIEWED</div><div>' + incSources.length + '</div></div>' +
        '<div><div class="mono-quiet small-caps">CLAIMS RECORDED</div><div>' + incClaims.length + '</div></div>' +
        '<div><div class="mono-quiet small-caps">LAST REVIEWED</div><div>' + escapeHTML(lastReviewed) + '</div></div>' +
        (incident.reconstruction_status
          ? '<div><div class="mono-quiet small-caps">CAUSAL RECONSTRUCTION</div><div>' +
            escapeHTML(formatLabel(incident.reconstruction_status)) + '</div></div>'
          : '') +
      '</div>';

    if (Array.isArray(incident.timeline) && incident.timeline.length) {
      html += '<section aria-labelledby="sec-event-timeline"><h3 id="sec-event-timeline">§ Event timeline</h3>' +
        '<dl class="classification-grid">';
      incident.timeline.forEach((event) => {
        html += '<dt>' + escapeHTML(event.date) + '</dt><dd>' + escapeHTML(event.label) + '</dd>';
      });
      html += '</dl></section>';
    }

    // § How the account developed (horizontal interactive timeline)
    html += '<section aria-labelledby="sec-timeline"><h3 id="sec-timeline">§ How the account developed</h3>' +
      '<p class="mono-quiet">The entries below run in the order the public learned of them. Where an event date and a publication date differ, the page says which one it is using.</p>';
    if (!incClaims.length) {
      html += '<p class="empty-state">No records published in this edition.</p>';
    } else {
      html += '<div class="timeline-controls">' +
        '<button type="button" class="btn" id="tl-prev" aria-label="Previous timeline event">← Previous</button>' +
        '<button type="button" class="btn" id="tl-next" aria-label="Next timeline event">Next →</button>' +
      '</div>' +
      '<div class="timeline-track" id="timeline-wrap" tabindex="0" aria-label="Evidence timeline">';

      incClaims.forEach((claim) => {
        const src = sourceById.get(claim.source_id);
        const quote = formatClaimQuote(claim, src);

        html += '<div class="timeline-node">' +
          '<button type="button" class="timeline-node-trigger" data-claim-id="' + escapeHTML(claim.id) +
            '" aria-controls="incident-notes exhibit-drawer" aria-pressed="false" aria-label="View claim notes for ' +
            escapeHTML(claim.id) + ' from ' + escapeHTML(src ? src.publisher : 'unknown') + '">' +
            '<span class="timeline-date">CLAIM ' + escapeHTML(claim.id) + ' · ' +
            escapeHTML(claim.date_made || 'unknown') + ' · ' + escapeHTML(src ? src.publisher : 'unknown') + '</span>' +
            '<span class="timeline-quote">' + escapeHTML(quote) + '</span>' +
            '<span class="mono-quiet timeline-evidence">Evidence: ' +
          escapeHTML(formatLabel(claim.classification && claim.classification.evidence_status || 'unknown')) +
            ' · Confidence as stated: ' + escapeHTML(formatLabel(claim.confidence_as_stated || 'unstated')) + '</span>' +
            '<span class="revision-insertion">↳ ' + escapeHTML(claim.assessment) + '</span>' +
            '<span class="mono-quiet timeline-node-hint">Read claim note →</span>' +
          '</button>';
        html += '<p class="mono-quiet timeline-source">Source ' + escapeHTML(src ? src.publisher : '—') +
          (src && src.publication_date ? ' · ' + escapeHTML(src.publication_date) : '') +
          (src && src.url ? ' — <a href="' + escapeHTML(src.url) + '" target="_blank" rel="noopener">Read source →</a>' : '') +
          '</p></div>';
      });
      html += '</div>';
    }
    html += '</section>';

    // § Where the accounts part ways
    html += '<section aria-labelledby="sec-changed"><h3 id="sec-changed">§ Where the accounts part ways</h3>' +
      '<p class="mono-quiet">Two claims that look contradictory are often just two ways of saying the same thing at different levels of detail. The mark between them explains which.</p>';
    if (!incRels.length) {
      html += '<p class="mono-quiet">No comparative relationships recorded.</p>';
    } else {
      incRels.forEach((rel) => {
        const ca = claimById.get(rel.claim_a_id);
        const cb = claimById.get(rel.claim_b_id);
        const sa = ca ? sourceById.get(ca.source_id) : null;
        const sb = cb ? sourceById.get(cb.source_id) : null;
        const relInfo = RELATION_MAP[rel.relation] || { glyph: 'U', label: 'Unresolved' };
        html += '<div class="method-section">' +
          '<p class="mono">' + escapeHTML(relInfo.glyph) + ' · ' + escapeHTML(relInfo.label) + '</p>' +
          '<p><strong>' + escapeHTML(ca ? ca.id : rel.claim_a_id) + ' · ' + escapeHTML(sa ? sa.publisher : 'Unknown source') +
          ':</strong> ' + escapeHTML(formatClaimQuote(ca, sa)) + '</p>' +
          '<p><strong>' + escapeHTML(cb ? cb.id : rel.claim_b_id) + ' · ' + escapeHTML(sb ? sb.publisher : 'Unknown source') +
          ':</strong> ' + escapeHTML(formatClaimQuote(cb, sb)) + '</p>' +
          '<p class="mono-quiet">' + escapeHTML(rel.rationale || '') + '</p>' +
          '</div>';
      });
    }
    html += '</section>';

    // § How the claim was coded
    const fields = [
      ['AUTONOMY', primaryCls.autonomy || 'unknown'],
      ['BOUNDARY CROSSED', primaryCls.boundary_crossed || 'unknown'],
      ['CONCEALMENT', primaryCls.concealment || 'unknown'],
      ['EVIDENCE STATUS', primaryCls.evidence_status || 'unknown'],
      ['CAUSAL ROLE', primaryCls.causal_role || 'unknown'],
      ['REALIZED OR DEMONSTRATED', primaryCls.realized_vs_demonstrated || 'unknown'],
      ['STAGE DESCRIBED', primaryCls.stage_described || 'unknown']
    ];
    html += '<section aria-labelledby="sec-cls"><h3 id="sec-cls">§ How the claim was coded</h3>' +
      '<p class="mono-quiet">These values describe the first recorded claim, ' +
      escapeHTML(primaryClaim ? primaryClaim.id : 'unknown') +
      '. Each claim has its own evidence status and confidence in the timeline above.</p>' +
      '<dl class="classification-grid">';
    fields.forEach(([k, v]) => {
      html += '<dt>' + escapeHTML(k) + '</dt><dd>' + escapeHTML(formatLabel(v)) + '</dd>';
    });
    html += '</dl></section>';

    // § Where this comes from
    html += '<section aria-labelledby="sec-sources"><h3 id="sec-sources">§ Where this comes from</h3>' +
      '<p class="mono-quiet">The wording below is quoted exactly, and the original is one click away.</p>';
    if (!incSources.length) {
      html += '<p class="mono-quiet">No sources recorded.</p>';
    } else {
      incSources.forEach((src) => {
        html += '<p class="mono-quiet">' +
          escapeHTML(src.publisher) + ' · ' +
          escapeHTML(formatLabel(src.source_type)) + ' · ' +
          escapeHTML(src.publication_date || '—') + ' · ' +
          'Access: ' + escapeHTML(src.access_to_evidence || 'unknown') +
          (src.url ? ' · <a href="' + escapeHTML(src.url) + '" target="_blank" rel="noopener">Open original source →</a>' : '') +
          '</p>';
      });
    }
    html += '</section>';

    // § What this page cannot tell you
    html += '<section aria-labelledby="sec-limits"><h3 id="sec-limits">§ What this page cannot tell you</h3>' +
      '<blockquote>We compare public accounts. We have not investigated the incident ourselves, and we would not want you to think otherwise. Each interpretation links back to the evidence available in the cited sources, and where that evidence is thin, the page says so.</blockquote>' +
      '</section>';

    rootEl.innerHTML = html;
    initTimelineAnimation(rootEl);
    initTimelineInteractions(rootEl, incident, incClaims, sourceById);
  }

  function initTimelineInteractions(rootEl, incident, claims, sourceById) {
    const notes = document.getElementById('incident-notes');
    const marginalia = notes && global.DeltaMarginalia ? new global.DeltaMarginalia(notes) : null;
    const buttons = rootEl.querySelectorAll('.timeline-node-trigger');

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const claim = claims.find((item) => item.id === button.dataset.claimId);
        if (!claim) throw new Error('Timeline claim not found: ' + button.dataset.claimId);
        if (!marginalia || !global.DeltaMarginalia) throw new Error('Case notes are unavailable.');

        const source = sourceById.get(claim.source_id);
        const record = {
          claimId: claim.id,
          incidentTitle: incident.title || incident.id,
          claimType: claim.claim_type,
          quote: formatClaimQuote(claim, source),
          assessment: claim.assessment,
          sourcePublisher: source ? source.publisher : 'Unknown source',
          sourceDate: source ? source.publication_date : '',
          evidenceStatus: claim.classification && claim.classification.evidence_status,
          confidence: claim.confidence_as_stated,
          url: source ? source.url : ''
        };

        buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
        marginalia.update(record);

        if (global.matchMedia && global.matchMedia('(max-width: 1199px)').matches) {
          const opened = global.DeltaApp.openDrawer(global.DeltaMarginalia.renderRecord(record), button);
          if (!opened) throw new Error('Claim details drawer is unavailable.');
        }
      });
    });
  }

  function initTimelineAnimation(rootEl) {
    const wrap = rootEl.querySelector('#timeline-wrap');
    if (!wrap) return;

    const prevBtn = rootEl.querySelector('#tl-prev');
    const nextBtn = rootEl.querySelector('#tl-next');
    if (prevBtn) prevBtn.addEventListener('click', () => wrap.scrollBy({ left: -300, behavior: 'smooth' }));
    if (nextBtn) nextBtn.addEventListener('click', () => wrap.scrollBy({ left: 300, behavior: 'smooth' }));

    const phrases = wrap.querySelectorAll('.revision-phrase');
    const reduced = prefersReducedMotion();

    if (reduced || !('IntersectionObserver' in global)) {
      phrases.forEach((p) => p.classList.add('is-highlighted', 'is-struck'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            phrases.forEach((p, idx) => {
              global.setTimeout(() => p.classList.add('is-highlighted'), idx * 150);
              global.setTimeout(() => p.classList.add('is-struck'), 280 + idx * 150);
            });
            observer.disconnect();
          }
        });
      },
      { threshold: 0.15 }
    );
    observer.observe(wrap);
  }

  global.DeltaTimeline = { renderIncidentPage: renderIncidentPage };
})(window);
