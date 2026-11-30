# HaqCheck

HaqCheck helps people in India discover government welfare programmes, understand which published criteria match their answers, and prepare for an official application. The live catalogue includes 56 central and Tamil Nadu schemes across eight categories, with unresolved criteria and document gaps shown clearly.

[Explore all schemes](https://main.d31gva1d594dnt.amplifyapp.com/#/explore) · [Check your options](https://main.d31gva1d594dnt.amplifyapp.com/)

## Local development

Use Node.js 22 or newer and npm. The project was developed with Node.js 24.

```sh
npm ci
VITE_DEMO_MODE=true npm run dev -- --host 127.0.0.1
npm test
npm run build
```

Open http://127.0.0.1:5173. The explicit local preview uses the sourced catalog and runs the matching rules in the browser. To connect to an AWS API, set `VITE_DEMO_MODE=false` and `VITE_API_BASE_URL` to the deployed HTTPS API endpoint. Without an API endpoint, a live-mode build shows a configuration error when it tries to load data.

The eligibility questionnaire and its results do not persist. The separate HaqCheck Family page stores anonymous household answers and its checklist only in this browser’s local storage; use “Clear local household” to remove them. Only the IDs of checked individual scheme checklist items are otherwise stored locally. HaqCheck requests no names, Aadhaar numbers, or document uploads. The official scheme authority decides eligibility.

## AWS and catalog

- [Deployment runbook](docs/DEPLOY.md) covers Sydney, profile `haqcheck`, and the Amplify Hosting → API Gateway → Lambda → DynamoDB deployment.
- [Catalog](data/catalog.mjs) loads the 56 structured entries from `data/expansion/` and the original five. Forty are marked source-complete; 16 show published evidence gaps. Run `npm run catalog:check` to validate schema, duplicate names and official-source structure.
- The Explore page supports search, category, state and government filters. Eligibility checks use data-driven, explainable rules and distinguish eligible, potentially eligible, ineligible and insufficient-information results.
- [Progress log](PROGRESS.md) records verified environment, test and deployment evidence.
- [Product brief](docs/PRODUCT.md), [build plan](docs/BUILD.md), and [submission checklist](docs/SUBMISSION.md) capture the original requirements.
