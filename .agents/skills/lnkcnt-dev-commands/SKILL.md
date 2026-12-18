---
name: lnkcnt-dev-commands
description: Package manager and format/lint/build commands for the lnkcnt CLI package. Use when installing dependencies, formatting or linting code, building the package, or setting up the local environment.
metadata:
    internal: true
---

# lnkcnt dev commands

- This project uses pnpm. Replace `npm` with `pnpm` and `npx` with `pnpx`.
- Helpful commands:
    - `pnpm build`: compiles TypeScript sources in `bin/` to `dist/`.
    - `pnpm fmt`: runs prettier to format code.
    - `pnpm lint`: runs eslint and the TypeScript type check to find potential issues.
