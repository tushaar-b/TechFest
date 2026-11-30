# Product specification
## Problem and audience
Indian citizens may struggle to discover relevant government benefits, interpret eligibility criteria and prepare documents. The product serves citizens across India with central and Tamil Nadu schemes. Existing official portals remain the source of truth. The differentiator is actionable readiness, not a claim of being the first scheme finder.

## P0 user journey
1. Landing: clear value proposition, start button, privacy and unofficial-service notice.
2. Short questionnaire: age band or age, state, student status, education level, occupation, annual household income band or unknown. Ask additional criteria only if relevant; allow skip. Never request Aadhaar numbers, names, phone, exact address or document files.
3. Results: eligible on published criteria, potentially eligible, insufficient information, and ineligible on answers, each with reasons. Show criteria, source, date checked, benefit type and official application link. The scheme authority makes the official eligibility decision. Missing information must not be treated as passing. Income bands that cross a threshold yield unknown.
4. Scheme detail: eligibility explanation, required vs conditional documents, checklist, next action and official link. Readiness = checked required items / known required items; if requirements incomplete or zero, show unavailable, not 100%. Clearly separate readiness from eligibility. Store only checklist state locally if needed; no profile persistence by default.
5. English UI; Tamil static UI translation is P1, only ship if complete and reviewed. Hindi is stretch. Do not translate official rules inaccurately.

## Design direction
Premium civic-tech, warm ivory backgrounds, deep ink text, restrained teal accent, accessible contrast, clean cards, generous whitespace, consistent type scale. Mobile first (360px), desktop responsive, keyboard accessible, semantic forms, visible focus, loading/error/empty states. No fake government logos, fake testimonials, fabricated stats, unnecessary gradients or stock hero images. Use lucide icons if convenient. Build a coherent dashboard, not a generic admin template.

## Data and matching
The November 2026 expansion target is up to 50 government schemes with at least 25 source-complete records. The live directory currently has 56 entries, 40 marked source-complete and 16 carrying explicit evidence gaps; see [PROGRESS.md](../PROGRESS.md) for the current audit. Verify scheme identity, criteria, dates, documents and application URLs against official government sources. Record source URLs, date checked and unresolved criteria. Do not infer missing requirements. Do not ship synthetic fixture as verified. Do not scrape private portals or require external APIs at runtime.

Use structured rules with field, operator, value, explanation, source. Support eq, in, lte, gte and unknown; inclusive/exclusive thresholds must match official rules (add lt/gt as needed). AND groups by default; implement OR only if needed and test it. Unmodeled criteria must force needs-more-information rather than a confident match. Separate scheme eligibility, application windows and document readiness. Display expired/unknown application windows accurately. Validate official URLs and use safe external links. Keep data provenance visible.

## Acceptance criteria
- A visitor can finish questionnaire and see explainable results on a deployed URL.
- The directory approaches the requested target of 50 entries while maintaining at least 25 source-complete entries; current counts are recorded in the progress log.
- Changing profile changes matching results; unknown fields yield uncertain results.
- Checklist updates readiness correctly and conditional items are not silently counted.
- No sensitive data is stored or logged; backend errors are handled.
- Mobile and desktop tested; source links checked; no misleading claims.
- Real AWS backend integration works; local fixture mode explicitly labeled and never silently substitutes for production.
