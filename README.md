# The Disclosure Delta

**After the headlines, the evidence keeps changing.**

The Disclosure Delta is a source-linked publication and interactive research tool for examining how public accounts of AI-agent incidents evolve over time.

An incident may make the news in a day. The evidence surrounding it can take weeks or months to emerge. Initial disclosures may be narrowed, independent investigations may add context, and later accounts may disagree about what happened.

The Disclosure Delta makes those changes easier to inspect. It connects individual claims to their original sources and explains how claims from different sources relate—whether they corroborate, qualify, differ in scope, or genuinely contradict one another.

**The goal is to make the public record of that incident more transparent and traceable.**

[Click here to view the project.](https://anwitadpillai.github.io/the-disclosure-delta/)

---

## Why this project exists

AI incident databases help document harmful or unexpected AI-related events. But recording an incident and understanding how accounts of that incident change are different tasks.

Consider two sources reporting different numbers. Are they contradicting each other, or counting different things? Does a later statement correct an earlier one, clarify its scope, or describe a different stage of the incident?

Without a way to inspect the underlying claims, readers can mistake a qualification for a contradiction—or overlook a genuine disagreement.

The Disclosure Delta explores a claim-level approach to this problem.

## What it does

The first edition is a working prototype containing **five incidents, 17 sources, 30 claims, and 13 explicit relationships**.

Its main features include:

- **Source-linked claims:** Individual claims remain attached to their original source and wording.
- **Evidence context:** Each claim records its evidence basis and status, along with whether the source expresses confidence, hedges, or leaves confidence unstated.
- **Incident timelines:** Follow how public accounts develop across disclosures, investigations, and later responses.
- **Claim comparison:** Inspect relationships between claims, with a written rationale explaining each assessment.
- **Filtering:** Narrow the records by available evidence and classification fields.
- **CSV export:** Export the currently filtered records for further examination.
- **Responsive interface:** Explore the same evidence and comparison details on desktop and mobile.

## How claim relationships work

The project distinguishes between nine types of relationships:

| Relationship | Meaning |
|---|---|
| Corroborates | Independent evidence supports the same claim. |
| Qualifies | A claim narrows or adds conditions to another. |
| Different specificity | Claims describe the same mechanism at different levels of detail. |
| Different definition | The same term is used with different meanings. |
| Different stage | Claims describe different points in an incident's timeline. |
| Different confidence | Claims express different levels of certainty. |
| Contradicts | Two claims make incompatible factual assertions. |
| Not comparable | Claims concern different objects or questions. |
| Unresolved | Available evidence is insufficient to determine the relationship. |

A difference is not automatically a contradiction. The interface reserves its contradiction treatment for claims assessed as genuinely incompatible.

Every relationship should have a rationale explaining why that classification was chosen.

## Research and methodology

The project draws on existing work in AI incident documentation, including:

- [AI Incident Database — Editors' Guide](https://docs.incidentdatabase.ai/editors-guide/)
- [OECD AI Incidents and Hazards Monitor — Methodology](https://oecd.ai/en/incidents-methodology)
- [AIAAIC — AI, algorithmic and automation incidents and controversies](https://www.aiaaic.org/)

These resources demonstrate the importance of collecting and organizing incident information. The Disclosure Delta explores a narrower layer: making relationships between claims about the same incident explicit and inspectable.

### Evidence principles

The project follows several principles:

1. **Preserve source wording.** Claims should retain their original wording and link to the source from which they were extracted.
2. **Separate claims from assessments.** What a source says is distinct from how the project interprets its relationship to another claim.
3. **Distinguish evidence from confidence.** A source's evidence basis and its expressed certainty are separate considerations.
4. **Preserve uncertainty.** Unknown, disputed, and insufficiently evidenced details should not be silently converted into facts.
5. **Avoid false contradictions.** Differences in scope, definitions, specificity, or timing should not automatically be classified as contradictions.
6. **Make reasoning inspectable.** Relationship classifications should include a written rationale.

For more detail, see the project's [Methodology](method.html).

## Scope and limitations

The Disclosure Delta is an evidence-comparison prototype, not an independent incident investigation.

It does not:

- Independently verify every reported event.
- Establish definitive causal responsibility.
- Estimate AI-agent failure rates.
- Rank companies, models, or systems by safety.
- Treat the number of documented incidents as a measure of model behaviour.
- Claim comprehensive coverage of AI-agent incidents.

The first edition is deliberately small and focuses on incidents with multiple public accounts that can be compared.

A source-linked claim is not automatically an independently verified fact. A classification is an analytical assessment, not a substitute for the original evidence.

The current coding has not undergone independent inter-rater validation. Independent review, broader case coverage, and a stronger correction process are planned next steps.

## Technology

The project is built with:

- HTML
- CSS
- Vanilla JavaScript
- JSON
- SVG

It is designed as a lightweight web publication without requiring a heavy frontend framework or a dedicated backend.

## Project data

The incident records are stored in JSON, keeping the content separate from the presentation layer.

The data is organized around three central concepts:

- **Incidents:** The events being examined.
- **Sources:** The original disclosures, investigations, statements, and reporting.
- **Claims and relationships:** The individual assertions extracted from sources and the assessed relationships between them.

This separation makes it possible to update a source, add a claim, or revise a relationship without treating the entire incident record as a single narrative.

## Current edition

**Five cases. One first edition.**

The project is a starting point for a more transparent way of examining evolving AI incident records. Its value lies not in claiming to have the final answer, but in showing readers where claims came from, what they support, and where uncertainty remains.

Future work includes independent review of the coding, expansion of the incident collection, and improvements to the correction and update process.

---

## Author

Built independently as a solo hackathon project.