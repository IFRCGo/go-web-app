---
"go-web-app": minor
---

Upgrade react-router-dom (and react-router) to 7.18.7

- Stringify numeric route params passed to `generatePath`, which react-router now types more strictly as `string | null | undefined`
