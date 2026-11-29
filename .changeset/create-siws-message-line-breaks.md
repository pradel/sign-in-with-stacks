---
"sign-in-with-stacks": patch
---

Reject line breaks in the `statement` and `requestId` of `createSiwsMessage`. A `requestId` with a line break added lines to the signed message, such as a `Resources` section that `parseSiwsMessage` read back as part of it. A statement with `\r`, U+2028 or U+2029 was accepted, but `parseSiwsMessage` rejects the resulting message, so it could never be verified. Both now throw `SiwsInvalidMessageFieldError`.
