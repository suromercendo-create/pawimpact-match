# PawImpact Match — transparent micro-gifts and capped sponsor matching
**Prototype, not a live donation service.**

## Why this exists
A donor may have a small budget, an affinity for a cause and little information about where a gift would help. A shelter needs predictable funding, while a sponsor needs a way to cap spending and audit outcomes. PawImpact Match connects those needs in a responsive digital experience: select a cause and gift amount, compare fictional campaigns, inspect the reasons for the recommendation, then perform a simulated checkout.

## Funding mechanism
A visitor voluntarily gives MYR 5–100 to their selected rescue campaign. A sponsor can match a fraction of eligible gifts (up to MYR 20 per transaction and MYR 300 per demo pool). The gift is never increased automatically. A transaction applies no more than the remaining campaign funding gap. The ledger shows donor gift, sponsor match, total allocation and status; CSV export helps a shelter or sponsor review the records. In production, a verified payment provider would accept funds for an onboarding-approved rescue account and a signed, idempotent settlement webhook would update the server ledger. The sponsor would pre-commit its pool through a separate agreement. **All recipients, payments, matches and receipts in the current version are synthetic. No funds or live payment hooks are connected.**

## Modeling
The ML task is to estimate donation likelihood for a proposed visitor–campaign pair. Training uses 16,000 simulated opportunities generated with a documented, stochastic mechanism, including cause affinity, normalized log gift, campaign urgency, unmet funding fraction, evidence quality, effective match ratio and optional prior support. No identity or protected attributes are used, and species is excluded. Logistic regression is fitted with normalized features. The browser computes the same sigmoid using exported coefficients; a unit test matches 16 Python predictions at numerical tolerance 1e-12.

Alternatives are a constant prior, urgency-only logistic model, and a model omitting sponsor match. We evaluate two independently seeded 5,000-row test sets, including a shifted mechanism with novel shelter groups, lower cause alignment and changed match response.

| Simulated holdout | Model | ROC-AUC | AP | Brier |
|---|---|---:|---:|---:|
| Independent | Constant | 0.5000 | 0.1868 | 0.1519 |
| Independent | Urgency only | 0.5412 | 0.2053 | 0.1516 |
| Independent | Without matching feature | 0.7272 | 0.3806 | 0.1360 |
| Independent | Full model | 0.7395 | 0.4043 | 0.1336 |
| Shifted | Constant | 0.5000 | 0.1294 | 0.1160 |
| Shifted | Urgency only | 0.5596 | 0.1554 | 0.1155 |
| Shifted | Without matching feature | 0.7546 | 0.3085 | 0.1023 |
| Shifted | Full model | 0.7539 | 0.3095 | 0.1029 |

The estimates discriminate simulated outcomes better than simple baselines, but this measures agreement with a synthetic mechanism, not real-world fundraising success. The notebook reports calibration and group error; shifted calibration is not assumed stable. Ranking uses estimated combined gift-plus-match value with a modest 20% maximum uplift for unmet need. Visitors retain final choice. Real validation requires a consented, randomized or prospectively held-out pilot using actual receipt outcomes and sponsor commitments; no uplift is claimed.

## System and cost
The app has no paid inference calls, external models, live scraping or backend for the sandbox. Static HTML, CSS and JS execute locally; the model only requires a dot product and sigmoid. Assuming a free static hosting allowance and 1,000 monthly visitors, hosting and paid inference are MYR 0 in the prototype. If hosting costs change, the calculator allows a higher cost. Example payment fees are assumed at 3% of combined donor and sponsor funds; verify real provider charges before launch. These conversion rates and sponsor contributions are hypothetical, not derived from real transactions.

| Scenario per 1,000 visitors | Donor | Sponsor | Gross | Fee | Net before operations |
|---|---:|---:|---:|---:|---:|
| conservative | 200.00 | 30.00 | 230.00 | 6.90 | 223.10 |
| base | 750.00 | 225.00 | 975.00 | 29.25 | 945.75 |
| optimistic | 2000.00 | 300.00 | 2300.00 | 69.00 | 2231.00 |

All figures MYR. The baseline scenario assumes 5% visitor-to-gift conversion, MYR 15 average gift, a 30% aggregate matched share and a capped MYR 300 pool. These are funnel planning assumptions distinct from modeled probability conditional on a simulated opportunity. The tool does not support real payments. Operational and onboarding labor costs excluded; margin is not profit.

## Abuse resistance and limitations
The demo rejects invalid gifts, unknown campaigns, repeated receipt tokens, rapid repeated checkout and exhausted campaign or sponsor budgets. It logs at most 25 fictional receipts per local session. The browser is not a trusted authority; production needs server-side authenticated payment events, unique verified transaction identifiers, rate limits, sponsor budget transactions, privacy protection and independent recipient verification. No real affiliation or PetFinder data is represented. No live donor trials have taken place.

## Reproduce and review
Run the attached public notebook end to end, then regenerate the browser model artifact using the repository instructions. All datasets used here are generated on demand; no restricted Competition Data or external assets are published. The demo uses original vector artwork.

Public demo: https://pawimpact-match-adarsh.adarsh-kumar-7701.chatgpt.site  
Public source repository: https://github.com/suromercendo-create/pawimpact-match  
Kaggle notebook: **[attach and verify Run All]**  
YouTube walkthrough: **[upload <=3 minutes and verify accessible link]**

AI-assisted development disclosure: this is an AI-assisted working prototype; the entrant must review, understand and adapt it, verify rights and license terms, and accurately disclose assistance before submission.
