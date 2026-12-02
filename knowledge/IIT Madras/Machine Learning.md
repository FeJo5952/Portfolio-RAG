---
title: Machine Learning
category: learning
evidence: learning_summary
updated: 2026-12-02
---

# Machine Learning

## Supervised learning, preprocessing and evaluation

I use these notes to explain ideas I have practised in scikit-learn coursework and tabular ML projects. A main lesson for me is that a model's evaluation is only useful when I keep the training and evaluation data separate.

### Training and evaluation

I split features and targets into training and evaluation data before I learn preprocessing statistics. I fit imputation, scaling, feature selection, and target-dependent transformations using only the appropriate training fold. I call it leakage when information that would not be available at prediction time influences training or model selection.

### ColumnTransformer and Pipeline

I use `ColumnTransformer` to apply different steps to groups of columns, such as filling missing numbers and encoding categories. I use `Pipeline` to connect preprocessing to a model so the same fitted steps are used during training and prediction. With cross-validation, the pipeline fits those steps inside each training fold.

Different models may require different representations. Linear models often benefit from scaled numeric features and one-hot encoding. Tree models may not need numeric scaling, and some boosting libraries can consume explicitly identified categorical features.

### Missing values and encoding

I use an imputer to replace missing values with a learned value such as a median or the most common category. One-hot encoding creates indicator columns for categories. Target encoding uses the target values, so I keep it separated by training fold; using all target values before validation can leak information into my evaluation.

### Classification metrics

I use precision to ask how many predicted positives are correct, and recall to ask how many actual positives I found. F1 combines precision and recall using their harmonic mean. Macro F1 calculates F1 for each class and gives every class equal weight, which matters when I care about minority classes too.

I use a confusion matrix to see which labels my model predicts for each actual class. Looking at per-class recall and the mistakes in that matrix can reveal problems that overall accuracy hides.

For binary predictions, I can change the positive-class probability threshold to trade precision against recall. I choose that threshold using suitable validation data, not the final test set.

### Evidence and uncertainty

In my own notebooks, I keep a saved configuration, executed cell output, hold-out metric, cross-validation result, and Kaggle leaderboard score separate. Each is a different kind of evidence. If I repeatedly choose models on one hold-out set, I need another independent evaluation before I treat the selected score as a measure of general performance.

## Boosting and tree ensembles

I use these notes to connect ideas from my ML coursework with my workspace-rental experiments. They describe what I have studied, not a certification of expertise.

### Bagging and boosting

I learned that a decision tree makes predictions by repeatedly splitting the feature space, and that a deep tree can overfit. Bagging fits models on resampled data and combines their predictions to reduce variance. Random Forest also chooses from randomized groups of features when it builds its trees.

In gradient boosting, I add trees one at a time. Each new tree tries to improve the current ensemble according to a loss function, often by following the loss gradient or pseudo-residuals. The learning rate controls how much each tree contributes. The number and complexity of trees also affect fit and overfitting.

### XGBoost

I studied XGBoost as a gradient-boosted tree library with regularization and efficient tree-building methods. When I tune it, I consider the learning rate, tree depth, number of trees, row and column sampling, and regularization. Recent versions can handle categorical features when I represent and enable them correctly, so I check the library version and pipeline I am using.

In my workspace-rental coursework, I compared XGBoost with other model families for a multiclass price-tier prediction task. I used macro F1 for evaluation. I keep the validation metric separate from the objective that the model optimizes while training.

### LightGBM and CatBoost

I learned that LightGBM uses histogram-based methods to build boosted trees efficiently. It can use categorical features when I identify and provide them correctly. CatBoost handles categories through its own processing, including ordered methods intended to reduce target leakage in category statistics.

These libraries expect different inputs, especially for categorical features. I do not assume that an encoding that works for one model is right for all the others.

### Early stopping and reliable comparison

I use early stopping to monitor an evaluation set and stop adding boosting rounds when improvement stalls. It works only when I pass the required evaluation data and settings to the actual fit call. Setting a large number of trees by itself is not early stopping.

When I compare models, I use the same data split and metric. I distinguish a selected hold-out result from performance on an untouched test set. Trying many experiments on the same hold-out can make my selection too optimistic. A small score difference on one split does not show that one boosting library is always better.

## PCA and clustering

In my ML Foundations and ML Techniques coursework, I studied PCA, kernel and dual PCA, and K-means. I have not deployed every method in a project; these are topics I have learned and practised.

### Principal Component Analysis

I use PCA to find orthogonal directions that capture large variance in centered numerical data. Keeping fewer directions can reduce the number of dimensions. Each component combines the original features; PCA does not simply select a few original columns.

When I store examples as rows, data with n examples and d features has shape (n, d). Keeping k components gives transformed data with shape (n, k). I can derive PCA using eigenvectors of the covariance matrix or an SVD of the centered data.

I center the data before fitting PCA, and I consider scaling when feature units differ. Explained variance tells me how much variation the components capture; it does not guarantee that they help prediction. I fit PCA on training data and then apply that same fitted transformation to evaluation data.

### Dual and kernel PCA

I learned that dual PCA works with relationships between examples instead of forming the feature covariance matrix directly. Kernel PCA uses a matrix of pairwise similarities to represent data in an implicit feature space, which can capture nonlinear structure. The kernel and its settings change the representation I get.

### K-means

I understand K-means as a repeated process: assign each point to a nearby centroid, then recompute each centroid as the mean of its assigned points. It minimizes the squared Euclidean distances within clusters. I need to choose the number of clusters, and initialization can change the result.

K-means++ helps me spread out the initial centroids using distances when choosing them. I scale features when their units differ because squared distance is sensitive to scale. K-means finds groups without class labels, so I still need to inspect the data to understand what those groups mean.
