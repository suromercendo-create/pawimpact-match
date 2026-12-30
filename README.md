# PawImpact Match
**Independent AI Fur Good competition prototype — all data and transactions are simulated.**

A lightweight digital fundraising tool that matches a visitor's self-selected cause and budget to transparent fictional rescue campaigns, using a trained logistic regression to estimate donation likelihood and allocate a capped sponsor match. All inference runs inside the browser; no LLM, scraping, credentials, server or real payments.

## Quick start
Public demo: https://pawimpact-match-adarsh.adarsh-kumar-7701.chatgpt.site 
- Open `index.html` in a modern browser, or serve `dist` on any static host: `python -m http.server 8000`.
- Pick a cause and an amount, open a campaign, simulate a gift, then inspect the ledger and use **Test duplicate receipt protection**.
- The local state can be reset. The app never moves money.
- Exported CSV is a fictional transaction audit, not a financial statement.

## Reproduce
```sh
python -m pip install -r requirements.txt
python train.py
node core.test.js
```
The training script generates deterministic synthetic opportunities using three independent seeds and a changed data-generating process in the shifted holdout. It exports feature transforms, standardized logistic coefficients, and evaluation metrics to `model-data.js`. The JS model consumes the exact features and weights; parity tests compare 16 held-out Python results within 1e-12. `PawImpact_Notebook.ipynb` includes self-contained generator, training, evaluation, calibration and cost estimates and can run in Kaggle without downloading competition data. `validation.json` records measured metrics and versions.

## Safety / limitation
No real donor outcomes or transactions are used; the model only checks fit to the documented simulation. Fundraising assumptions are scenarios, not measured uplift. Campaigns, sponsor pool and recipient organizations are fictional. No use of live PetFinder.my listings, endpoints or copied images. No external API keys. Production needs verified recipients, written sponsor agreements, regulated payment-provider checkout, webhook authentication, idempotency, server-side caps and rate limiting, human review, privacy policy and a prospectively measured pilot. The browser demo cannot enforce abuse limits across devices. Do not deploy as an actual fundraiser without those steps.

## Competition checklist
- Review official competition [overview](https://www.kaggle.com/competitions/petfinder-ai-fur-good), [rules](https://www.kaggle.com/competitions/petfinder-ai-fur-good/rules), and [data](https://www.kaggle.com/competitions/petfinder-ai-fur-good/data). Rules permit synthetic transaction logs and sandbox checkout and prohibit live scraping.
- Verify the entrant's eligibility and personally accept the binding competition rules in Kaggle. Entry certifies original work and rights. This prototype was developed with AI assistance; review/adapt it and disclose assistance truthfully. Confirm that you can grant all competition rights; never misstate authorship or validation.
- Publish the notebook on Kaggle and verify Run All. Attach it as a public Project File.
- The demo is shared publicly; keep it running through judging. Link this repository and verify judge access.
- Upload the <=3 minute walkthrough to YouTube, provide cover and product screenshots, and put verified links in the writeup below 1,500 words. No submission has been made by this project.
- Submission deadline 28 Feb 2027 23:59 UTC / 1 Mar 2027 05:29 IST. Confirm current deadlines before entering.

## Layout
`train.py` training and validation; root-level HTML/CSS/JS static app, `core.test.js` model and transaction tests, `validation.json`, `UI_TEST.md` and `WRITEUP_DRAFT.md` evidence and draft; notebook standalone.

## License
MIT for code; CC BY 4.0 for written documentation. See the license files. AI-assisted development is disclosed; the entrant must independently review and validate all findings.
