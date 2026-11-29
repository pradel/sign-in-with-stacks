---
"sign-in-with-stacks": patch
---

Tighten the types of the error classes. `details` on `SiwsInvalidMessageFieldError` and the other errors is typed `string | undefined`, which is what it holds for an error created without details. `walk()` follows `cause` only through `Error` instances, matching its `Error` return type.
