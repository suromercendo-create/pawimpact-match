# Product walkthrough — under 3 minutes
1. Problem and solution: small gifts are matched with fictional rescue needs; browser classification is low-cost.
2. Choose Food, RM30. The recommendation changes to the Midnight Meal Club and quotes RM15 matched.
3. Inspect the sandbox confirmation: combined RM45; no real payment.
4. Ledger: one simulated RM45 receipt and duplicate prevention.
5. Validation: 16k synthetic training rows, two independent 5k holdouts, ROC-AUC 0.7395 and Brier 0.1336 on the independent test; 16 Python/JS parity cases pass. These are simulated outcomes, not real conversion evidence.
6. Unit economics: 1,000 hypothetical visitors, 5% conversion, RM15 gift, 30% assumed sponsor contribution, RM300 pool cap, 3% illustrative fees. RM945.75 net before operations, zero paid inference. Not real revenue.
7. Final: consented real pilot; fund flow requires verified shelters and signed payment webhooks. Source and notebook reproducible; no live PetFinder data.
