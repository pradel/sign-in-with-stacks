---
"sign-in-with-stacks": patch
---

Check every message field in `validateSiwsMessage` and `verifySiwsMessage`. They accepted a message with a nonce shorter than 8 alphanumeric characters, a version other than `1`, a `uri` or resource that is not an RFC 3986 URI, or an `Issued At` that is not a valid date. They now return `false` for those messages. A message without a scheme now matches an expected `scheme` of `https`, as the SIWS format assumes HTTPS when the scheme is omitted; it previously never matched.
