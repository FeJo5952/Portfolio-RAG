---
title: Python object model APIs and testing
category: learning
evidence: learning_summary
updated: 2026-11-30
---

# Python, APIs, and testing

## Python fundamentals and object model

Felix's notes cover lists and dictionaries, comprehensions, functions, regular expressions, file handling, classes, inheritance, and Python's object model. A class defines behavior and state organization; an instance is an object created from it. Inheritance lets a subclass reuse or specialize parent behavior.

A classmethod receives the class as `cls`, while an instance method receives the instance as `self`. Type hints describe intended types for tools and readers; they do not automatically enforce types at runtime. Overloads describe several accepted call signatures, with a single runtime implementation.

Enums have names and values, which can differ. Constructing an enum from a value is different from looking it up by member name. This distinction caused the pickle round-trip bug addressed in Felix's icalendar contribution.

## FastAPI and serving

FastAPI defines a Python web application and its HTTP endpoints. Uvicorn is an ASGI server that runs such an application. A Python function returning a value locally is different from an HTTP endpoint that validates input, handles requests, and serializes responses.

Work experience includes FastAPI and GCP service/pipeline work. The public record does not establish expertise in every backend framework or real-time communication technique.

## Testing and workflow

pytest discovers and runs tests. Fixtures provide reusable setup, and parametrization exercises a behavior over several cases. A useful regression test reproduces the original failure and passes after the fix. Type checking with mypy and linting/formatting with Ruff serve different purposes from runtime tests.

Git branches isolate changes. A fork and upstream repository have different roles. Pull requests provide a place for review, tests, and discussion. Felix's icalendar notes document adjusting implementation and tests in response to maintainer feedback, with AI assistance disclosed.
