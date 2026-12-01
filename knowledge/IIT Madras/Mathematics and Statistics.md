---
title: What I learned in mathematics, probability, and statistics
category: learning
evidence: learning_summary
updated: 2026-11-30
---

# My mathematics, probability, and statistics notes

In my IIT Madras coursework, I have studied linear algebra, calculus, probability, descriptive statistics, and common probability distributions. These are learning notes; they do not mean that I have finished the diploma or every course.

## Linear algebra and calculus

I use vectors and matrices to represent numerical data and transformations. I check matrix dimensions before multiplying them, and I remember that matrix multiplication is generally not commutative. The null space is the set of vectors that a matrix maps to zero. I also learned that only an invertible square matrix has an inverse; solving a system does not mean every matrix has one.

I think of a derivative as a measure of local change. A partial derivative looks at one input of a multivariable function while holding the others fixed, and the gradient collects those partial derivatives. Gradient descent uses the gradient and a learning rate to update parameters toward a lower value of a differentiable objective.

I use Taylor approximations to estimate a function near a point. A first-order approximation uses a local linear term; a second-order approximation also accounts for curvature.

## Probability

I use conditional probability to describe the chance of one event when another event is known. Bayes' rule connects P(A given B) to P(B given A), the prior P(A), and P(B), when P(B) is not zero. I distinguish independence, where joint probability factors into a product, from mutual exclusivity.

I use permutations to count ordered arrangements and combinations to count unordered selections. Before choosing a formula, I check whether the problem allows repetition.

## Statistics and distributions

I use the mean, median, and mode to summarize different parts of a distribution. Variance and standard deviation describe spread. I remember that extreme observations can move the mean more than the median.

I studied the Bernoulli distribution for a single binary outcome and the binomial distribution for successes across a fixed number of independent trials with the same success probability. I also studied discrete uniform and hypergeometric distributions. I choose a distribution by checking whether its assumptions fit the situation, rather than by picking a familiar formula.
