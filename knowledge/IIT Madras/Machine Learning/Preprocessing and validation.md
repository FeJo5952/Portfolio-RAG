---
title: Preprocessing pipelines leakage and evaluation
category: learning
evidence: learning_summary
updated: 2026-11-30
---

# Preprocessing, pipelines, and evaluation

This summary covers concepts used in Felix's scikit-learn coursework and tabular ML projects.

## Training and evaluation

Split features and targets into training and evaluation data before learning preprocessing statistics. Imputation, scaling, feature selection, and target-dependent transformations must learn their state from the appropriate training fold. Leakage occurs when information unavailable at prediction time influences training or model selection.

## ColumnTransformer and Pipeline

ColumnTransformer applies different transformations to selected groups of columns, such as numeric imputation and categorical encoding. Pipeline chains preprocessing with an estimator so the same fitted transformations are applied at training and prediction time. During cross-validation, a correctly specified pipeline fits transformations within each training fold.

Different models may require different representations. Linear models often benefit from scaled numeric features and one-hot encoding. Tree models may not need numeric scaling, and some boosting libraries can consume explicitly identified categorical features.

## Missing values and encoding

An imputer estimates replacements such as medians or frequent categories. One-hot encoding creates indicator columns. Target encoding uses target information and requires careful training-fold separation; using the complete target before validation can leak evaluation information.

## Classification metrics

Precision measures how many predicted positives are correct. Recall measures how many actual positives are found. F1 combines precision and recall as a harmonic mean. Macro F1 computes F1 per class and averages the class scores equally, which is useful when minority classes matter.

A confusion matrix shows which actual classes are predicted as which labels. Inspecting per-class recall and confusions can reveal weaknesses hidden by overall accuracy.

For binary predictions, changing the positive-class probability threshold trades precision against recall. Select a threshold on suitable validation data, not the final test set.

## Evidence and uncertainty

A saved notebook configuration, an executed cell output, a hold-out metric, a cross-validation result, and a Kaggle leaderboard score are different forms of evidence. State which one supports a claim. Repeated model selection on one hold-out requires additional independent validation before interpreting the selected score as general performance.
