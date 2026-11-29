---
"sign-in-with-stacks": patch
---

Reject SIWS messages whose signed text differs from the parsed fields. `parseSiwsMessage` read fields written in a multi-line statement in place of the real ones, and dropped text after the last field, so a signed `Expiration Time` placed after `Not Before` was ignored and the message never expired. It now returns no fields for these messages, so `verifySiwsMessage` and the better-auth plugin reject them. Parsing a long input without the message fields also took time quadratic in its length, which let one request to the better-auth verify endpoint block the server; it is now linear.
