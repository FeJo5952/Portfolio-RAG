---
title: Workspace rental price tier classification
category: project
evidence: coursework_project
updated: 2026-11-30
---

# Workspace rental price tier classification

This IIT Madras Diploma in Data Science Machine Learning Practice coursework project predicts one of four workspace-rental price tiers from listing characteristics. The target is `price_tier`, and the main evaluation metric is macro F1, which gives each class equal weight. It is coursework rather than a separately published GitHub portfolio project.

The project work includes exploratory analysis, missing-value handling, categorical and text processing, scikit-learn ColumnTransformer and Pipeline structures, feature engineering, and comparisons between linear, bagging, and boosting models. Models considered include Logistic Regression, Random Forest, HistGradientBoosting, LightGBM, XGBoost, and CatBoost.

Important engineering topics include preserving train/test transformations, avoiding target leakage, handling high-cardinality operator identifiers, identifying categorical features correctly for each model, early stopping, and refitting a selected configuration for prediction.

Experiments use numbered notebook snapshots and distinguish local hold-out metrics, cross-validation when actually run, and Kaggle leaderboard scores. A model configuration appearing in a notebook is not proof that its training cell executed. Repeatedly choosing models on the same hold-out can make its reported score optimistic.

This portfolio summary does not nominate a final score or winning notebook version. The project has several dated experiments with different evaluation protocols; current results need to be tied to an executed snapshot before quoting them.

The project's practical value is the complete tabular classification workflow, comparison of preprocessing choices and models, and careful interpretation of validation evidence.
