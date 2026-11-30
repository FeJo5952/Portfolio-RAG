---
title: IIT Madras flight price and churn assignments
category: project
evidence: coursework_project
updated: 2026-11-30
---

# Flight price regression and churn classification

## Flight price regression

The KA1 coursework predicts flight prices. Work includes exploratory data analysis, feature preparation, missing-value handling, regression model comparison, and evaluation using R-squared and error metrics. Route-based duration imputation is an example of using domain structure: source, destination, and stops can help estimate a missing duration.

A lower duration-imputation error is not sufficient evidence of better flight-price prediction. The complete model should be compared on the same held-out examples. Imputation statistics must be learned from training data rather than from the evaluation targets or test set.

## Churn classification

The KA2 coursework predicts customer exit/churn, with `exit_status` as the classification target and F1 as an important metric. The work includes imputation, categorical handling, class imbalance, comparing models, probability-based prediction, and ensemble experiments.

Changing a probability threshold changes the precision/recall balance. A threshold selected using the same hold-out repeatedly needs fresh validation before its performance is generalized. A local prediction CSV is distinct from a submitted and scored Kaggle result.

These assignments are coursework evidence. This summary does not assert a competition medal, a final submitted score, or a production deployment.
