# Browser verification — 30 Dec 2026
Observed the running application in Chrome via the static development preview.
1. Initial 8 campaigns, MYR 300 sponsor pool, no receipts.
2. Changed the selected cause to Food and the gift to RM 30; The Midnight Meal Club rose to first place. Quote: RM 30 donor + RM 15 sponsor = RM 45.
3. Opened confirmation dialog and verified the three amounts and the sandbox notice.
4. Confirmed simulated gift: ledger displayed one receipt and combined RM 45, no real funds moved. Sponsor balance became RM 285.
5. Clicked duplicate receipt protection; observed “Duplicate receipt blocked: no second donation or sponsor credit.”
6. Verified displayed evaluation values (AUC 0.7395, Brier 0.1336), baseline comparison and RM 945.75 hypothetical monthly economics.
7. Source test suite: 16 numerical prediction-parity cases plus ranking, invalid values, budget caps, duplicate, cooldown, exhausted pool, and financial arithmetic; all passed.

Desktop browser preview tested; responsive layout includes device-width viewport and mobile breakpoints; physical Android browser was not tested. Private hosted deployment succeeded, but public access has not been granted and Kaggle/YouTube application submission has not occurred.

A 500px-wide mobile browser viewport was also observed: 8 campaign cards, rendered page width 485px within the viewport (no horizontal page overflow). This was browser responsive QA, not a physical Android device test.
