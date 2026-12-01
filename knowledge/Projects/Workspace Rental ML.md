---
title: My workspace rental price-tier coursework project
category: project
evidence: coursework_project
updated: 2026-11-30
---

# My workspace rental price-tier project

I worked on this project as part of the Machine Learning Practice coursework in the IIT Madras Diploma in Data Science. The task is to use details about a workspace listing to predict one of four price tiers. The target column is `price_tier`. I used macro F1 as the main metric because it gives each class equal weight.

I explored the data and built preprocessing and model-comparison workflows. My work includes filling missing values, handling category and text columns, creating features, and using scikit-learn `ColumnTransformer` and `Pipeline`. I compared linear models, bagging models, and boosting models, including Logistic Regression, Random Forest, HistGradientBoosting, LightGBM, XGBoost, and CatBoost.

The project taught me to fit data transformations only on training data, avoid target leakage, and check how a model handles high-cardinality categories. Different models need different input formats, especially for categorical columns. I also studied early stopping and how to refit a chosen model before making predictions.

I kept numbered notebook copies while trying different approaches. I treat a local hold-out score, a cross-validation result, and a Kaggle leaderboard score as different kinds of evidence. A model appearing in a notebook does not prove its training code ran. Repeatedly choosing models on the same hold-out set can also make that score too optimistic.

I do not name a single final score or winning notebook version here because the project contains experiments with different evaluation setups. A result should be tied to the exact notebook and executed output that produced it. This is coursework, not a separate public GitHub portfolio project.

The main value of the project for me is learning the full tabular classification workflow: understand the data, preprocess it safely, compare models fairly, and explain what the evaluation does and does not show.
