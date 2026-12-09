# Socket Package URL

This repository implements the Package URL specification in TypeScript and ships
CommonJS packages. Run `pnpm install --frozen-lockfile`, `pnpm run check`, and
`pnpm test` from the repository root. Keep package exports compatible with Node
18.20.8 and keep conformance fixtures pinned to the reviewed upstream input.

Use lowercase messages without trailing punctuation for `PurlError`. Use
sentence case and a final period for plain argument validation errors.
