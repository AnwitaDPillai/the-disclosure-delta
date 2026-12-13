# The Disclosure Delta

An evidence-linked investigation into how public accounts of AI-agent failures evolve.

Static site built with HTML, CSS, vanilla JavaScript, and JSON. No framework, no backend, no build step. Deploy-ready to Netlify.

## File Structure

- `index.html` — Editorial landing page with 4-step clip-path scrollytelling and three-stage motif
- `compare.html` — Responsive incident cards, separate claim comparisons, client-side filters, CSV export, and marginalia panel
- `incident.html?incident=<id>` — Source-attributed evidence timeline, classifications, relationships, and sources
- `method.html` — Methodology, relationship taxonomy, limitations, and corrections
- `about.html` — Project overview and colophon
- `css/` — `tokens.css`, `typography.css`, `layout.css`, `components.css`, `motion.css`
- `js/` — `app.js`, `matrix.js`, `timeline.js`, `marginalia.js`, `filters.js`, `scrolly.js`
- `data/data.json` — Evidence dataset (five incidents in this edition)

## Data Entry (`data/data.json`)

Every visible claim **must** include both `verbatim_quote` and a source `url`. Claims missing either are rendered as `[unverified — withheld]`.

```json
{
  "incidents": [{
    "id": "INC-XXX",
    "title": "",
    "date_start": "",
    "date_end": "",
    "short_summary": "",
    "anchor_source_ids": []
  }],
  "sources": [{
    "id": "SRC-XXX",
    "incident_id": "",
    "publisher": "",
    "source_type": "company|provider|government|international_body|independent_research|independent_analysis|journalism|founder_statement",
    "url": "",
    "publication_date": "",
    "access_to_evidence": ""
  }],
  "claims": [{
    "id": "CLM-XXX",
    "incident_id": "",
    "source_id": "",
    "verbatim_quote": "",
    "location": "",
    "claim_type": "observed_behaviour|interpretation|classification|consequence|disclosure_process|evidence_limit|lab_self_report|remediation",
    "basis": "transcript_analysis|self_report|lab_self_report|provider_self_report|government_investigation|first_party_statement|third_party_statement",
    "confidence_as_stated": "explicit|hedged|unstated",
    "assessment": "",
    "date_made": "",
    "classification": {
      "autonomy": "",
      "boundary_crossed": "",
      "concealment": "",
      "evidence_status": "",
      "causal_role": "",
      "realized_vs_demonstrated": "",
      "stage_described": ""
    }
  }],
  "relationships": [{
    "id": "REL-XXX",
    "claim_a_id": "",
    "claim_b_id": "",
    "relation": "corroborates|qualifies|different_specificity|different_definition|different_stage|different_confidence|contradicts|not_comparable|unresolved",
    "rationale": "",
    "date_assessed": ""
  }]
}
```

`source_type` describes the publisher or publication. `classification.evidence_status` describes the standing of that individual claim's evidence; values used in this edition include `lab_self_report`, `provider_self_report`, `government_self_report`, `independent_investigation`, `institutional_synthesis`, `third_party_statement`, `journalism`, `first_party_statement`, and `independent_analysis`. Use `unknown` when the evidence status is not established. `confidence_as_stated` records the source's certainty separately.

Claims are source-attributed statements. Relationships are separate records and must identify both `claim_a_id` and `claim_b_id`. Leave claims without a comparison unlinked; do not assign `unresolved` merely because no relationship exists. Use `unresolved` only when a specific paired question remains unsettled.
