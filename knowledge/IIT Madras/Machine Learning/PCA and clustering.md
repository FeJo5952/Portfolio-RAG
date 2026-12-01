---
title: What I learned about PCA and clustering
category: learning
evidence: learning_summary
updated: 2026-11-30
---

# My notes on PCA and clustering

In my ML Foundations and ML Techniques coursework, I studied PCA, kernel and dual PCA, and K-means. I have not deployed every method in a project; these are topics I have learned and practised.

## Principal Component Analysis

I use PCA to find orthogonal directions that capture large variance in centered numerical data. Keeping fewer directions can reduce the number of dimensions. Each component combines the original features; PCA does not simply select a few original columns.

When I store examples as rows, data with n examples and d features has shape (n, d). Keeping k components gives transformed data with shape (n, k). I can derive PCA using eigenvectors of the covariance matrix or an SVD of the centered data.

I center the data before fitting PCA, and I consider scaling when feature units differ. Explained variance tells me how much variation the components capture; it does not guarantee that they help prediction. I fit PCA on training data and then apply that same fitted transformation to evaluation data.

## Dual and kernel PCA

I learned that dual PCA works with relationships between examples instead of forming the feature covariance matrix directly. Kernel PCA uses a matrix of pairwise similarities to represent data in an implicit feature space, which can capture nonlinear structure. The kernel and its settings change the representation I get.

## K-means

I understand K-means as a repeated process: assign each point to a nearby centroid, then recompute each centroid as the mean of its assigned points. It minimizes the squared Euclidean distances within clusters. I need to choose the number of clusters, and initialization can change the result.

K-means++ helps me spread out the initial centroids using distances when choosing them. I scale features when their units differ because squared distance is sensitive to scale. K-means finds groups without class labels, so I still need to inspect the data to understand what those groups mean.
