---
"sign-in-with-stacks": patch
---

Reject impossible dates and a comma in the domain in `parseSiwsMessage`. A date such as `2023-02-30T00:00:00Z` rolled over into another day (March 2) instead of being rejected; it now parses as an Invalid Date, which `validateSiwsMessage` and `verifySiwsMessage` reject. The domain pattern read `+-.` as a character range that also matches `,`, so a domain such as `ex,ample.com` parsed; it no longer does.
