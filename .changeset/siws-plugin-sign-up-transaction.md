---
"sign-in-with-stacks": patch
---

Harden the better-auth plugin's sign-up and error handling:

- A new wallet's user, wallet address and account are created in one database transaction. A failure partway through used to leave a user behind, and with the wallet-derived email already taken that wallet could never sign up again.
- `/siws/verify` no longer returns the internal error message of an unexpected failure, which could include database errors, in its 401 response. It logs the error with the better-auth logger instead.
- `/siws/nonce` returns a 500 with code `FAILED_TO_CREATE_VERIFICATION` when the nonce can't be stored, for example when a `verification.create.before` database hook vetoes it, instead of returning a nonce that can never be verified.
