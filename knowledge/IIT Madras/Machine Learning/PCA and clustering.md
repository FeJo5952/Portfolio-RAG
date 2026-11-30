---
title: PCA kernel PCA and K means
category: learning
evidence: learning_summary
updated: 2026-11-30
---

# PCA and clustering

Felix's ML Foundations and ML Techniques notes include PCA, kernel/dual PCA, and K-means. These are learning topics rather than a claim that every variant was deployed in a project.

## Principal Component Analysis

PCA finds orthogonal directions that capture large variance in centered numerical data. Projecting onto a smaller set of those directions can reduce dimensionality. The components are combinations of the original features; PCA does not simply select a few original columns.

Using a convention where examples are rows, a matrix with n examples and d features has shape (n, d). Keeping k components produces transformed data of shape (n, k). PCA can be obtained from eigenvectors of the covariance matrix or from an SVD of the centered data.

Centering matters, and scaling can matter when feature units differ. Explained variance describes variance captured, not guaranteed predictive usefulness. Fit PCA on training data and apply the fitted transformation to evaluation data.

## Dual and kernel PCA

Dual PCA works through relationships between examples instead of forming the feature covariance matrix directly. Kernel PCA uses a kernel matrix to represent similarities in an implicit feature space and can represent nonlinear structure. Kernel choice and parameters affect the representation.

## K-means

K-means alternates between assigning each point to a nearby centroid and recomputing each centroid as its assigned points' mean. It minimizes within-cluster squared Euclidean distances. The number of clusters k must be chosen, and initialization can affect the solution.

K-means++ spreads out initial centroids using a distance-weighted selection procedure. Feature scaling matters because squared distance is sensitive to units. Clusters are groupings discovered without class labels; their interpretation requires examination of the data.
