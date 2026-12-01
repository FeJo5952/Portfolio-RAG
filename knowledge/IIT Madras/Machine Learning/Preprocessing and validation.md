---
title: What I learned about preprocessing and model evaluation
category: learning
evidence: learning_summary
updated: 2026-11-30
---

# My notes on preprocessing, pipelines, and evaluation

I use these notes to explain ideas I have practised in scikit-learn coursework and tabular ML projects. A main lesson for me is that a model's evaluation is only useful when I keep the training and evaluation data separate.

## Training and evaluation

I split features and targets into training and evaluation data before I learn preprocessing statistics. I fit imputation, scaling, feature selection, and target-dependent transformations using only the appropriate training fold. I call it leakage when information that would not be available at prediction time influences training or model selection.

## ColumnTransformer and Pipeline

I use `ColumnTransformer` to apply different steps to groups of columns, such as filling missing numbers and encoding categories. I use `Pipeline` to connect preprocessing to a model so the same fitted steps are used during training and prediction. With cross-validation, the pipeline fits those steps inside each training fold.

Different models may require different representations. Linear models often benefit from scaled numeric features and one-hot encoding. Tree models may not need numeric scaling, and some boosting libraries can consume explicitly identified categorical features.

## Missing values and encoding

I use an imputer to replace missing values with a learned value such as a median or the most common category. One-hot encoding creates indicator columns for categories. Target encoding uses the target values, so I keep it separated by training fold; using all target values before validation can leak information into my evaluation.

## Classification metrics

I use precision to ask how many predicted positives are correct, and recall to ask how many actual positives I found. F1 combines precision and recall using their harmonic mean. Macro F1 calculates F1 for each class and gives every class equal weight, which matters when I care about minority classes too.

I use a confusion matrix to see which labels my model predicts for each actual class. Looking at per-class recall and the mistakes in that matrix can reveal problems that overall accuracy hides.

For binary predictions, I can change the positive-class probability threshold to trade precision against recall. I choose that threshold using suitable validation data, not the final test set.

## Evidence and uncertainty

In my own notebooks, I keep a saved configuration, executed cell output, hold-out metric, cross-validation result, and Kaggle leaderboard score separate. Each is a different kind of evidence. If I repeatedly choose models on one hold-out set, I need another independent evaluation before I treat the selected score as a measure of general performance.
