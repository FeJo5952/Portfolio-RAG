---
title: SQL and Data Analysis
category: learning
evidence: learning_summary
updated: 2026-11-30
---

# SQL and Data Analysis

## Tables, keys and normalization

In my SQL notes, I cover relational tables, normalization, joins, grouping, filtering, and aggregation. I use a primary key to identify a row and a foreign key to describe a relationship between tables. Normalization helps reduce repeated facts and update problems by organizing related data.

## Joining tables

I use `INNER JOIN` when I want rows that match in both tables. `LEFT JOIN` keeps every row from the left table and fills in `NULL` when there is no match on the right. Before joining, I check the keys because a many-to-many join can multiply rows unexpectedly.

## Filtering and aggregation

`WHERE` filters individual rows before grouping; `HAVING` filters groups after aggregation. `COUNT(*)` counts rows, while `COUNT(column)` skips `NULL` values in that column.

I use `GROUP BY` to make groups for aggregation. A window function can calculate over related rows without collapsing the whole group into one row. A common table expression can make a multi-step query easier for me to read.

## SQL in my RAG project

My local RAG project's PostgreSQL catalog gives me a practical example of tables, foreign keys, views, aggregates, and restricted database roles. I learned that generated SQL can run without errors and still answer the wrong question, so I need to evaluate whether the result is correct too.

## pandas and NumPy

I use pandas DataFrames for labelled, tabular data and Series for labelled one-dimensional data. Common tasks in my work include selecting rows and columns, handling missing values, joining tables, grouping, aggregating, and checking data types. I use NumPy for numerical arrays and vectorized calculations.

Before I join tables, I check their shapes and keys. A many-to-many join can unexpectedly multiply rows. Missing values, duplicates, data types, and when a value became available can all affect whether my analysis is reliable.

## Communicating analysis

I choose a chart based on the question I am trying to answer: a comparison, a trend, a distribution, or a relationship. A polished chart does not replace checking the data behind it. In my Elo dashboard, I used pandas and Plotly to present a rating method that updates as matches are played.
