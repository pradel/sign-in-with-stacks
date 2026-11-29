---
"sign-in-with-stacks": patch
---

Limit the size of the better-auth plugin's verify request. `/siws/verify` accepted a `message` and `signature` of any length and parsed the message before any authentication. It now rejects a `message` longer than 8,192 characters or a `signature` longer than 1,024 characters with a `400`, before parsing.
