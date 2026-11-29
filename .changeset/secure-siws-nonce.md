---
"sign-in-with-stacks": patch
---

Generate nonces from a cryptographically secure source. `generateSiwsNonce` built nonces from `Math.random`, and each call returned the previous nonce shifted by one character, so anyone who saw one nonce could guess the next in at most 16 tries. It now returns 48 bytes from `crypto.getRandomValues` as 96 hex characters, the same format as before.
