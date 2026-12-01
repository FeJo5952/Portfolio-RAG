---
title: What I learned about boosting and tree ensembles
category: learning
evidence: learning_summary
updated: 2026-11-30
---

# My notes on boosting and tree ensembles

I use these notes to connect ideas from my ML coursework with my workspace-rental experiments. They describe what I have studied, not a certification of expertise.

## Bagging and boosting

I learned that a decision tree makes predictions by repeatedly splitting the feature space, and that a deep tree can overfit. Bagging fits models on resampled data and combines their predictions to reduce variance. Random Forest also chooses from randomized groups of features when it builds its trees.

In gradient boosting, I add trees one at a time. Each new tree tries to improve the current ensemble according to a loss function, often by following the loss gradient or pseudo-residuals. The learning rate controls how much each tree contributes. The number and complexity of trees also affect fit and overfitting.

## XGBoost

I studied XGBoost as a gradient-boosted tree library with regularization and efficient tree-building methods. When I tune it, I consider the learning rate, tree depth, number of trees, row and column sampling, and regularization. Recent versions can handle categorical features when I represent and enable them correctly, so I check the library version and pipeline I am using.

In my workspace-rental coursework, I compared XGBoost with other model families for a multiclass price-tier prediction task. I used macro F1 for evaluation. I keep the validation metric separate from the objective that the model optimizes while training.

## LightGBM and CatBoost

I learned that LightGBM uses histogram-based methods to build boosted trees efficiently. It can use categorical features when I identify and provide them correctly. CatBoost handles categories through its own processing, including ordered methods intended to reduce target leakage in category statistics.

These libraries expect different inputs, especially for categorical features. I do not assume that an encoding that works for one model is right for all the others.

## Early stopping and reliable comparison

I use early stopping to monitor an evaluation set and stop adding boosting rounds when improvement stalls. It works only when I pass the required evaluation data and settings to the actual fit call. Setting a large number of trees by itself is not early stopping.

When I compare models, I use the same data split and metric. I distinguish a selected hold-out result from performance on an untouched test set. Trying many experiments on the same hold-out can make my selection too optimistic. A small score difference on one split does not show that one boosting library is always better.
