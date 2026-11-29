---
"sign-in-with-stacks": patch
---

Narrow the optional `zod` peer dependency from `^3.0.0 || ^4.0.0` to `^4.0.0`. The better-auth plugin calls `z.email()`, which zod 3 doesn't have, so it never worked with zod 3. The core SIWS functions don't use zod.
