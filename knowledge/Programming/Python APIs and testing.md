---
title: What I have learned about Python APIs and testing
category: learning
evidence: learning_summary
updated: 2026-11-30
---

# Python, APIs, and testing

## Python fundamentals

In my Python notes, I cover lists and dictionaries, comprehensions, functions, regular expressions, file handling, classes, inheritance, and Python's object model. I think of a class as a way to organize behavior and state. An instance is an object made from that class, and a subclass can reuse or specialize behavior from its parent.

I learned that a class method receives the class as `cls`, while an instance method receives the current object as `self`. Type hints explain the types I expect and help readers and tools, but they do not enforce types while the program runs. Overloads describe several accepted call signatures that share one runtime implementation.

I also learned that enum member names and values can differ. Creating an enum from a value is not the same as looking it up by its member name. I saw why this matters when I worked on the pickle round-trip bug in my `icalendar` contribution.

## FastAPI and serving an application

I have studied how FastAPI defines a Python web application and its HTTP endpoints. Uvicorn is an ASGI server that can run such an application. A Python function that returns a value locally is different from an HTTP endpoint: an endpoint also needs to receive a request, validate the input, handle the request, and serialize the response.

My work experience includes FastAPI and GCP service and pipeline work. I am still developing my backend skills, so I do not claim expertise in every Python web framework or real-time communication method.

## Testing and working with others

I have used pytest to run tests. Fixtures let me reuse setup, and parametrized tests let me check the same behavior with several inputs. I try to make a regression test reproduce the original bug and then pass once the fix is in place. Type checking with mypy and linting or formatting with Ruff are different from running the program's tests.

I use Git branches to keep changes separate. A fork is my copy of a project, while the upstream repository is the original project. I use a pull request to share changes, run checks, and discuss them with maintainers. In my `icalendar` contributions, I changed code and tests in response to maintainer feedback and disclosed my use of AI assistance.
