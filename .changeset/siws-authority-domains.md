---
"sign-in-with-stacks": patch
---

Accept every RFC 3986 authority as a SIWS domain, and harden the remaining helpers:

- `createSiwsMessage` and `parseSiwsMessage` accept domains with userinfo (`user@example.com`) or an IPv6 or IPvFuture host (`[::1]:3000`), and `createSiwsMessage` accepts punycode top-level domains such as `example.xn--p1ai`. `createSiwsMessage` now rejects domain labels longer than 63 characters.
- `isUri`, used for `uri` and `resources`, rejects a malformed IPv6 host such as `https://[zz]/`.
- `parseSiwsMessage` keeps an empty statement or Request ID as `""` instead of dropping it.
- `verifySiwsMessage` returns `false` for a malformed signature instead of throwing.
- `parseSiwsMessage` is exported from the package entry point.
