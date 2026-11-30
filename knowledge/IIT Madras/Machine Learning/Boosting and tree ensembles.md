---
title: Boosting XGBoost LightGBM and CatBoost
category: learning
evidence: learning_summary
updated: 2026-11-30
---

# Boosting and tree ensembles

This learning summary connects concepts in Felix's ML coursework and workspace-rental experiments. It is study material, not a certification of expertise.

## Bagging and boosting

A decision tree repeatedly splits the feature space to make predictions. A deep tree can overfit. Bagging fits multiple models on resampled data and combines them to reduce variance. Random Forest adds randomized feature selection to a bagging-style collection of trees.

Gradient boosting adds trees sequentially. Each new tree aims to improve the current ensemble according to a loss function, often described through the loss gradient or pseudo-residuals. Learning rate controls the contribution of each added tree; tree count and complexity also affect fit and overfitting.

## XGBoost

XGBoost is a gradient-boosted tree implementation with regularization and efficient tree-building methods. Useful parameters include learning rate, tree depth, number of estimators, row/column subsampling, and regularization. Modern versions can handle categorical features when they are represented and enabled correctly; this should be checked against the actual library and pipeline.

In the workspace-rental project, XGBoost is one of several compared model families. The prediction task is multiclass price-tier classification evaluated using macro F1. A validation metric is distinct from the training objective.

## LightGBM and CatBoost

LightGBM uses histogram-based techniques for efficient boosting and supports categorical features when the data representation and fit configuration identify them correctly. CatBoost supports categorical features through its own processing, including ordered methods designed to reduce target leakage in categorical statistics.

These libraries have different input and categorical-feature requirements. An encoding appropriate for one model should not automatically be applied to all of them.

## Early stopping and reliable comparison

Early stopping monitors an evaluation set and limits additional boosting rounds when improvement stops. It is only active when the actual fit call supplies the necessary evaluation data and callback/settings. Merely specifying a large estimator count is not early stopping.

Compare models using the same split and metric. Distinguish selected hold-out results from untouched test performance. Reusing a hold-out for many experiments can make selection optimistic. A small score difference on one split is not enough to establish that one boosting library is universally better.
