/**
 * Responsive incident comparison cards with claim and relationship records kept distinct.
 */
(function (global) {
  'use strict';

  const { RELATION_MAP, escapeHTML, formatClaimQuote, renderEmptyState } = global.DeltaApp;

  function renderMatrix(container, data, marginalia, filterState) {
    if (!container) return;

    const { incidents, sources, claims, relationships } = data;
    if (!incidents.length || !sources.length) {
      renderEmptyState(container, 'No records published in this edition.');
      return;
    }

    const sourceById = new Map(sources.map((source) => [source.id, source]));
    const claimById = new Map(claims.map((claim) => [claim.id, claim]));

    const filteredIncidents = incidents.filter((incident) => {
      const incidentClaims = claims.filter((claim) => claim.incident_id === incident.id);
      return incidentClaims.some((claim) => {
        const classification = claim.classification || {};
        const source = sourceById.get(claim.source_id);
        if (filterState.autonomy && classification.autonomy !== filterState.autonomy) return false;
        if (filterState.boundary && classification.boundary_crossed !== filterState.boundary) return false;
        if (filterState.concealment && classification.concealment !== filterState.concealment) return false;
        if (filterState.evidence_status && classification.evidence_status !== filterState.evidence_status) return false;
        if (filterState.source_type && (!source || source.source_type !== filterState.source_type)) return false;
        return true;
      });
    });

    if (!filteredIncidents.length) {
      renderEmptyState(container, 'No records match the selected filters.');
      return;
    }

    let html = '<div class="comparison-grid" aria-label="Incident comparison cards">';
    filteredIncidents.forEach((incident) => {
      const incidentClaims = claims.filter((claim) => claim.incident_id === incident.id);
      const incidentRelationships = relationships.filter((relationship) =>
        claimById.has(relationship.claim_a_id) && claimById.has(relationship.claim_b_id) &&
        claimById.get(relationship.claim_a_id).incident_id === incident.id
      );

      html += '<article class="incident-compare-card">' +
        '<header class="incident-compare-head">' +
          '<p class="mono-quiet">' + escapeHTML(incident.id) + '</p>' +
          '<h3><a href="incident.html?incident=' + encodeURIComponent(incident.id) + '">' +
          escapeHTML(incident.display_title || incident.title || incident.id) + '</a></h3>' +
          '<p>' + escapeHTML(incident.short_summary || '') + '</p>' +
        '</header>' +
        '<section class="claim-register" aria-label="Claims">' +
          '<h4 class="compare-list-heading">Claims</h4>' +
          '<div class="claim-chip-list">';

      incidentClaims.forEach((claim) => {
        const source = sourceById.get(claim.source_id);
        const shortId = claim.id.split('-').pop();
        html += '<button type="button" class="claim-chip" title="' + escapeHTML(claim.id) + '" ' +
          'data-action="claim" data-incident-id="' + escapeHTML(incident.id) + '" ' +
          'data-claim-id="' + escapeHTML(claim.id) + '">' +
          '<span class="claim-chip-id">' + escapeHTML(shortId) + '</span>' +
          '<span><strong>' + escapeHTML(source ? source.publisher : 'Unknown source') + '</strong>' +
          '<small>View source claim</small></span>' +
          '</button>';
      });

      html += '</div></section>' +
        '<section class="relationship-register" aria-label="Claim comparisons">' +
          '<h4 class="compare-list-heading">Claim comparisons</h4>';

      if (!incidentRelationships.length) {
        html += '<p class="mono-quiet">No claim comparisons recorded.</p>';
      } else {
        html += '<div class="relationship-chip-list">';
        incidentRelationships.forEach((relationship) => {
          const relInfo = RELATION_MAP[relationship.relation] || { glyph: 'U', label: 'Unresolved' };
          const claimAId = relationship.claim_a_id.split('-').pop();
          const claimBId = relationship.claim_b_id.split('-').pop();
          html += '<button type="button" class="relationship-chip" data-action="relationship" ' +
            'data-incident-id="' + escapeHTML(incident.id) + '" ' +
            'data-rel-id="' + escapeHTML(relationship.id) + '">' +
            '<span class="claim-chip-mark">' + escapeHTML(relInfo.glyph) + '</span>' +
            '<span><strong>' + escapeHTML(relInfo.label) + '</strong>' +
            '<small>' + escapeHTML(claimAId) + ' ↔ ' + escapeHTML(claimBId) + '</small></span>' +
            '</button>';
        });
        html += '</div>';
      }

      html += '</section></article>';
    });
    html += '</div>';
    container.innerHTML = html;

    container.querySelectorAll('button[data-action]').forEach((button) => {
      const activate = () => {
        const incident = incidents.find((item) => item.id === button.dataset.incidentId);
        let record;
        if (button.dataset.action === 'claim') {
          const claim = claimById.get(button.dataset.claimId);
          const source = claim ? sourceById.get(claim.source_id) : null;
          record = claim && {
            kind: 'claim',
            incidentTitle: incident ? incident.title : '',
            claimId: claim.id,
            claimType: claim.claim_type,
            evidenceStatus: claim.classification && claim.classification.evidence_status,
            confidence: claim.confidence_as_stated,
            assessment: claim.assessment,
            quote: formatClaimQuote(claim, source),
            sourcePublisher: source ? source.publisher : '',
            sourceDate: source ? source.publication_date : '',
            url: source ? source.url : ''
          };
        } else {
          const relationship = relationships.find((item) => item.id === button.dataset.relId);
          if (relationship) {
            record = {
              kind: 'relationship',
              incidentTitle: incident ? incident.title : '',
              relationLabel: (RELATION_MAP[relationship.relation] || { glyph: 'U', label: 'Unresolved' }).glyph +
                ' · ' + (RELATION_MAP[relationship.relation] || { label: 'Unresolved' }).label,
              rationale: relationship.rationale,
              claims: [relationship.claim_a_id, relationship.claim_b_id].map((id) => {
                const claim = claimById.get(id);
                const source = claim ? sourceById.get(claim.source_id) : null;
                return {
                  claimId: id,
                  quote: formatClaimQuote(claim, source),
                  sourcePublisher: source ? source.publisher : '',
                  sourceDate: source ? source.publication_date : '',
                  evidenceStatus: claim && claim.classification && claim.classification.evidence_status,
                  confidence: claim && claim.confidence_as_stated,
                  url: source ? source.url : ''
                };
              })
            };
          }
        }

        if (!record) return;
        if (marginalia) marginalia.update(record);

        if (global.matchMedia && global.matchMedia('(max-width: 767px)').matches) {
          const drawer = document.getElementById('exhibit-drawer');
          const body = drawer && drawer.querySelector('.exhibit-drawer-body');
          if (drawer && body) {
            body.innerHTML = global.DeltaMarginalia.renderRecord(record);
            drawer.classList.add('is-open');
            drawer.setAttribute('aria-hidden', 'false');
            const closeButton = drawer.querySelector('[data-drawer-close]');
            if (closeButton) closeButton.focus();
          }
        }
      };

      button.addEventListener('focus', activate);
      button.addEventListener('click', activate);
    });
  }

  global.DeltaMatrix = { renderMatrix: renderMatrix };
})(window);
