/**
 * Client-side filters & CSV export for compare.html.
 * CSV export: 6 columns (incident, source, claim, relation, evidence_status, url).
 */
(function (global) {
  'use strict';

  const { RELATION_MAP, formatClaimQuote, formatLabel } = global.DeltaApp;

  function initFilters(stripEl, data, onFilterChange) {
    if (!stripEl) return;

    const state = {
      autonomy: '',
      boundary: '',
      concealment: '',
      evidence_status: '',
      source_type: ''
    };

    const selects = stripEl.querySelectorAll('select[data-filter]');
    selects.forEach((sel) => {
      const field = sel.dataset.filter;
      if (field === 'source_type') {
        const values = Array.from(new Set(data.sources.map((source) => source.source_type).filter(Boolean))).sort();
        values.forEach((value) => {
          const option = document.createElement('option');
          option.value = value;
          option.textContent = formatLabel(value);
          sel.appendChild(option);
        });
      } else {
        const fieldMap = {
          autonomy: 'autonomy',
          boundary: 'boundary_crossed',
          concealment: 'concealment',
          evidence_status: 'evidence_status'
        };
        const values = Array.from(new Set(data.claims
          .map((claim) => claim.classification && claim.classification[fieldMap[field]])
          .filter(Boolean))).sort();
        values.forEach((value) => {
          const option = document.createElement('option');
          option.value = value;
          option.textContent = formatLabel(value);
          sel.appendChild(option);
        });
      }
      sel.addEventListener('change', () => {
        state[sel.dataset.filter] = sel.value;
        onFilterChange(state);
      });
    });

    const resetBtn = stripEl.querySelector('#reset-filters');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        selects.forEach((select) => {
          select.value = '';
          state[select.dataset.filter] = '';
        });
        onFilterChange(state);
      });
    }

    const exportBtn = document.getElementById('export-csv-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => exportCSV(data, state));
    }
  }

  function csvEscape(val) {
    const str = String(val === null || val === undefined ? '' : val);
    if (/[",\n\r]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function exportCSV(data, filterState) {
    const { incidents, sources, claims, relationships } = data;
    const sourceById = new Map(sources.map((s) => [s.id, s]));
    const incidentById = new Map(incidents.map((i) => [i.id, i]));
    const claimById = new Map(claims.map((claim) => [claim.id, claim]));
    const matchesClaim = (claim) => {
      const src = sourceById.get(claim.source_id);
      const cls = claim.classification || {};
      if (filterState.autonomy && cls.autonomy !== filterState.autonomy) return;
      if (filterState.boundary && cls.boundary_crossed !== filterState.boundary) return;
      if (filterState.concealment && cls.concealment !== filterState.concealment) return;
      if (filterState.evidence_status && cls.evidence_status !== filterState.evidence_status) return;
      if (filterState.source_type && (!src || src.source_type !== filterState.source_type)) return false;
      return true;
    };
    const matchedClaims = claims.filter(matchesClaim);
    const matchedClaimIds = new Set(matchedClaims.map((claim) => claim.id));
    const matchedIncidentIds = new Set(matchedClaims.map((claim) => claim.incident_id));
    const rows = [[
      'record_type', 'incident_id', 'incident', 'claim_id', 'source_id', 'source',
      'source_type', 'claim', 'claim_a_id', 'claim_b_id', 'relation', 'rationale',
      'evidence_status', 'confidence_as_stated', 'url'
    ]];

    matchedClaims.forEach((claim) => {
      const incident = incidentById.get(claim.incident_id);
      const source = sourceById.get(claim.source_id);
      rows.push([
        'claim', claim.incident_id, incident ? incident.title || incident.id : claim.incident_id,
        claim.id, source ? source.id : claim.source_id, source ? source.publisher : '',
        source ? source.source_type : '', formatClaimQuote(claim, source), '', '', '', '',
        claim.classification ? claim.classification.evidence_status || 'unknown' : 'unknown',
        claim.confidence_as_stated || 'unstated', source ? source.url : ''
      ]);
    });

    relationships.forEach((relationship) => {
      const claimA = claimById.get(relationship.claim_a_id);
      const claimB = claimById.get(relationship.claim_b_id);
      if (!claimA || !claimB || !matchedIncidentIds.has(claimA.incident_id)) return;
      if (!matchedClaimIds.has(claimA.id) && !matchedClaimIds.has(claimB.id)) return;
      const incident = incidentById.get(claimA.incident_id);
      const relation = RELATION_MAP[relationship.relation];
      rows.push([
        'relationship', claimA.incident_id, incident ? incident.title || incident.id : claimA.incident_id,
        '', '', '', '', '', claimA.id, claimB.id, relation ? relation.label : relationship.relation,
        relationship.rationale, '', '', ''
      ]);
    });

    const csvContent = rows.map((r) => r.map(csvEscape).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'disclosure-delta-export.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  global.DeltaFilters = { initFilters: initFilters };
})(window);
