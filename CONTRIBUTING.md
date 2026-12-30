# Contributing to the Plane Node SDK

Thanks for helping improve `@makeplane/plane-node-sdk`. This guide covers local setup, the checks a change has
to pass, and how to open a pull request.

Found a bug or want a feature? [Open an issue](https://github.com/makeplane/plane-node-sdk/issues) first if the
change is large, so we can agree on the shape before you write it.

## Local setup

You need Node.js 20 or later. The repository pins its package manager in `package.json`, so let corepack
install the right one:

```bash
git clone https://github.com/makeplane/plane-node-sdk.git
cd plane-node-sdk
corepack enable
pnpm install
pnpm build
```

## Commands

| Command             | What it does                                                      |
| ------------------- | ----------------------------------------------------------------- |
| `pnpm build`        | Compile TypeScript, bundle the type definitions, check the bundle |
| `pnpm dev`          | Compile in watch mode                                             |
| `pnpm test:unit`    | Run the suites in `tests/unit/`                                   |
| `pnpm test:e2e`     | Run the suites in `tests/e2e/`                                    |
| `pnpm test`         | Run both                                                          |
| `pnpm check:lint`   | Lint with oxlint (`pnpm fix:lint` fixes what it can)              |
| `pnpm check:format` | Check formatting with oxfmt (`pnpm fix:format` rewrites)          |
| `pnpm check:types`  | Type-check `src/`, `tests/e2e/` and `examples/` together          |

## Running tests

Everything under `tests/unit/v2/` runs offline against a mock server, so it needs no setup:

```bash
pnpm test -- tests/unit/v2
pnpm test -- tests/unit/v2/readme-samples.test.ts
```

The other suites call a real Plane API. Without credentials they skip themselves; they do not fail. To run them,
copy the template and fill it in:

```bash
cp env.example .env
```

Jest loads `.env` from the repository root. Set `PLANE_API_KEY`, `PLANE_BASE_URL` and `TEST_WORKSPACE_SLUG`, plus
the ids in `env.example` for the suites you want to run. Use a workspace you can afford to lose: these suites
create and delete real data. `.env` is git-ignored; never commit a key.

Tests run one at a time to stay under the API's rate limit, so a full live run is slow.

## Making a change

Read these before you write code. They are short, and CI enforces what they say.

- [AGENTS.MD](AGENTS.MD) has the repository layout and the conventions every change follows.
- [CLAUDE.md](CLAUDE.md) has the architecture, the v2 kernel, and the rule sweeps in `tests/unit/v2/`.

The rules that catch most first pull requests:

- Every endpoint URL ends with `/`.
- Say "work item", never "issue", in names.
- No `any`. Use a real type, or `unknown` with a type guard.
- Files are kebab-case, classes PascalCase, methods camelCase.
- A v1 resource extends `BaseResource`. A v2 resource is a declaration over `V2Resource`, and the sweeps in
  `tests/unit/v2/` tell you what a new one has to satisfy.
- Never edit `src/api/v2/generated/constants.ts` by hand. It is generated from the API's OpenAPI document, which
  lives in a private Plane repository, so a maintainer regenerates it. If your change needs new constants, say
  so in the pull request.
- If you add or remove a public export, `pnpm build` fails on the type bundle check until you update its
  snapshot with `node scripts/check-types-bundle.mjs --write`. Review the diff it produces before you commit it.

Add or update tests with the change. A v2 method needs its request URL asserted against the mock server.

## Documentation

User documentation lives in three places, and a change to public behavior updates each one it touches:

| Where                                                                 | What belongs there                                                                                                     |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| [README.md](README.md)                                                | Installation and setup only                                                                                            |
| [docs/v2.md](docs/v2.md)                                              | The v2 guide, with samples CI compiles                                                                                 |
| [developers.plane.so](https://developers.plane.so/dev-tools/node-sdk) | The published docs, in [makeplane/docs](https://github.com/makeplane/docs) under `apps/developer-docs/docs/dev-tools/` |

Every TypeScript code block in `README.md`, `docs/v2.md`, `CLAUDE.md`, `AGENTS.MD` and this file is compiled
against `src/` by `tests/unit/v2/readme-samples.test.ts`. Tag every code block with its language; an untagged
block fails that test. Change a sample in `docs/v2.md` first, let the test prove it, then carry it to the
published docs.

## Opening a pull request

1. Branch from `main`.
2. Before you push, run what CI runs:

   ```bash
   pnpm check:lint
   pnpm check:format
   pnpm check:types
   pnpm build
   pnpm test:unit
   ```

3. Write the pull request title as a [Conventional Commit](https://www.conventionalcommits.org), such as
   `feat(v2): add release tags` or `fix: retry on 429`. It becomes the commit message on `main`.
4. Describe what changed and how you tested it.

CI runs lint, format, types and the build on every pull request. The unit and e2e suites need an API key, so
they run when a maintainer comments `/test` on the pull request. On a pull request from a fork the maintainer
comments `/test <full sha>` with the commit they reviewed, so pushing again means asking for another run.

## Releasing

Maintainers only. Bump `version` in `package.json`, merge it, then run the **Publish Node SDK to npm** workflow
from the Actions tab. It builds, runs the unit tests, publishes to npm and creates the GitHub release.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
