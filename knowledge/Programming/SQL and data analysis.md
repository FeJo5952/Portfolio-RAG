---
title: SQL pandas and practical data analysis
category: learning
evidence: learning_summary
updated: 2026-11-30
---

# SQL and practical data analysis

## SQL

Felix's notes cover relational tables, normalization, joins, grouping, filtering, and aggregation. A primary key identifies a row; a foreign key expresses a relationship to another table. Normalization reduces duplicated facts and update anomalies by organizing relationships appropriately.

INNER JOIN retains matching rows. LEFT JOIN retains all left-side rows and supplies NULLs when the right side has no match. WHERE filters rows before aggregation; HAVING filters groups. COUNT(*) counts rows, while COUNT(column) excludes NULL values in that column.

GROUP BY defines aggregation groups. Window functions compute over related rows without necessarily collapsing each partition into a single row. A common table expression can make a multi-step query easier to read.

The local RAG project's PostgreSQL catalog is a practical example of tables, foreign keys, views, aggregates, and restricted database roles. Its generated SQL can run successfully while answering the wrong question, so result correctness needs its own evaluation.

## pandas and NumPy

A pandas DataFrame holds labelled tabular data; a Series is a labelled one-dimensional structure. Common operations include selecting rows and columns, handling missing values, joining tables, grouping, aggregating, and inspecting types. NumPy provides numerical arrays and vectorized operations.

Check data shapes and keys before joining. A many-to-many join can multiply rows unexpectedly. Missing-value patterns, duplicates, data types, and the time at which information becomes available affect analytical reliability.

## Communicating analysis

Choose charts according to the question: comparisons, trends, distributions, or relationships. A polished chart does not replace validation of the underlying data. Felix's Elo dashboard is an example of using pandas and Plotly to present a sequential analytical method interactively.
