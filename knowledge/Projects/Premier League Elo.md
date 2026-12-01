---
title: My Premier League Elo dashboard
category: project
evidence: implemented_project
updated: 2026-11-30
---

# My Premier League Elo dashboard

I was reading an article about chess Elo ratings when I noticed how fair the system seemed as a way to compare players. I started wondering whether I could apply the same idea to football teams, where ordinary league rankings only show the current table and do not express how a team's strength changes from match to match. That question became my first Python project.

I wrote a program to calculate Elo ratings for Premier League teams and made an interactive dashboard to show how the ratings changed over time. The dashboard covers seasons from 1992–93 to 2024–25, according to its README.

I used Python and pandas to prepare the match data and update team ratings. I used Plotly for charts and Streamlit for the dashboard. Visitors can explore team rating trends by season, match-by-match changes, and the largest rating gains and losses in a season. I used line, bar, and bubble charts to show different views of the results.

This project does not use machine learning. Building it helped me get more comfortable with Python, data analysis, and making results easy to explore. It was one of the things that got me interested in data analysis.

The rating update compares the result of a match with the result expected from the teams' current ratings. A better-than-expected result raises a team's rating; a worse-than-expected result lowers it. I would check the actual code before giving exact rating parameters or match-data processing details.

Project link listed in my README: https://premier-leaguelo-ratings-dashboard.streamlit.app/ . I have not independently checked whether the app is currently online or when its data was last refreshed.
