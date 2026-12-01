---
title: Two merged Python icalendar contributions
category: contribution
evidence: contribution_notes
updated: 2026-11-30
---

# My contributions to Python icalendar

I wanted to make a contribution to an open-source Python project. I discussed the idea with Claude, which suggested the `icalendar` library as a place to look. I explored issues in the project and worked on two changes that were later merged. I used AI assistance while preparing the changes and have disclosed that in my contribution notes.

## Case-insensitive StrEnum lookup

Issue #1921 requested a lenient enum lookup. In PR #1933, I added `StrEnum.get(value, default)`. It lets a caller look up a known value and choose what to return when the value is not found, while ordinary enum construction stays strict. During review, I changed the lookup to ignore letter case by checking `value.upper()`.

I used a classmethod, overloads, `Self`, and a type variable to describe how the return type relates to the supplied default. I added tests for valid and invalid values, defaults, lowercase input on another enum, and the existing strict constructor behavior. I also updated the test discovery, coverage settings, documentation, and changelog. Maintainer feedback helped me refine the implementation and tests.

My notes record that the change was merged on 28 October 2026.

Public reference: https://github.com/collective/icalendar/pull/1933

## Enum pickle round-trip bug

While looking for another issue to work on, I investigated a pickle bug in enum members whose names differ from their values. I found that `__reduce_ex__` used a member's name, such as `IN_PROCESS`, even though reconstructing the enum requires its value, such as `IN-PROCESS`.

For Issue #1960 and PR #1961, I changed the reconstruction argument from `_name_` to `_value_`. I added a regression test that checks every member of each enum and confirms that it is the same member after a pickle round trip. I reproduced the problem, checked the Git history, validated the fix, and ran the project's tests and code checks. The review process also helped me understand the library's enum and serialization code.

My notes record that the change was merged on 20 October 2026.

Public reference: https://github.com/collective/icalendar/pull/1961

## What these contributions demonstrate

These contributions gave me practice reading an existing library, explaining a specific bug, writing regression tests, using Python enums and serialization, following typing conventions, and responding to code review. I contributed two changes; I do not claim ownership of the library as a whole.
