---
title: Premier League Elo ratings dashboard
category: project
evidence: implemented_project
updated: 2026-11-30
---

# Premier League Elo ratings dashboard

This was Felix's first substantial Python project. It calculates team Elo ratings from historical Premier League matches and presents them in a Streamlit dashboard, with README coverage from the 1992–93 season through 2024–25. It does not use machine learning; the work in data analysis and visualization helped Felix become comfortable with Python and sparked his interest in data analysis.

The workflow uses Python and pandas for data preparation and rating calculations, with Plotly for interactive visualization. Views include team rating trends across seasons, match-by-match ratings, and the largest single-season rating gains and losses. Charts include line, bar, and bubble plots.

The repository separates raw and processed data, calculation notebooks, and dashboard code. The project demonstrates data processing, sequential rating updates, interactive presentation, and turning an analytical method into a usable application.

Elo updates compare the observed match result with the result expected from the teams' current ratings. A stronger-than-expected result raises a team's rating; a weaker-than-expected result lowers it. Exact match preprocessing and rating parameters should be read from implementation before quoting them.

The README records this dashboard link: https://premier-leaguelo-ratings-dashboard.streamlit.app/ . The link is a project reference; this collection does not independently establish its current uptime or refresh schedule.
