---
name: create-pull-request
description: Use when creating or opening a pull request for the current branch in the Plane Node SDK repository, writing or rewriting a PR title or description here, or deciding what a PR must say about breaking changes, tests that ran, and release ordering against the Plane API.
---

# Create a pull request

Open a pull request against `main` whose title carries the Plane work item ID and whose description is written from
the whole diff, in four fixed headings.

The readers are SDK maintainers and, through the release notes, SDK users. They cannot see the callers of this
package, so the description has to say what a caller gains, what a caller must change, and what was verified.

## Workflow

1. **Base branch**: `main`, unless the user names another. A branch named `release-<version>` is a release PR: stop
   and use the `release-notes` skill instead.
2. **Gather context**, after `git fetch origin main`:
   - `git status -s` — uncommitted changes
   - `git log origin/main..HEAD --oneline` — every commit on the branch, not only the last. Two dots: three would
     also list what `main` gained since the branch was cut.
   - `git diff origin/main...HEAD --stat`, then the full diff. Skim `src/api/v2/generated/constants.ts` and the
     snapshot; both are generated.
   - `git diff origin/main...HEAD -- scripts/__fixtures__/types-bundle-exports.snapshot.txt` — exactly which public
     exports were added, removed or changed
   - `git rev-parse --abbrev-ref --symbolic-full-name @{u}` — whether the branch tracks a remote
   - If `.github/pull_request_template.md` exists, read it and fill in its headings instead of the shape below.
3. **Work item ID and type**: read both from the branch name (`feat/pai-2060-v2-agents` gives `feat` and
   `PAI-2060`). If the branch has no ID, ask the user; if they confirm there is none, the title has no bracket
   prefix. If the branch has no type either (a tool-made name such as `<user>/<slug>`), take the type from the
   diff. Do not rename the branch to fix it.
4. **Run the gates**, unless they already ran on this exact tree in this session: `pnpm check:lint`,
   `pnpm check:format`, `pnpm check:types`, `pnpm build`, `pnpm test:unit`. CI runs only the first four on a pull
   request. The unit suite, which holds every v2 rule sweep, runs in CI only on a `/test` comment, so a change
   that was never tested locally reaches review untested. Fix a red gate before opening the PR, or open it as a
   draft and say which gate is red.
5. **Draft the PR** in the shape under **Description** below.

   **Title**: `[WORK-ITEM-ID] <type>(<scope>): <concise summary>`, under 70 characters. The type is one of `feat`,
   `fix`, `chore`, `ci`, `refactor`, `test`, `docs`, `perf`. The scope is optional: `v2` for a change under
   `src/api/v2/`, `deps` for dependency bumps.

6. **Push and create**: push the branch (`-u` if it has no upstream), then create the PR with a HEREDOC body:

```bash
gh pr create --base main --title "[PAI-2060] feat(v2): workspace agents" --body "$(cat <<'EOF'
<PR body>
EOF
)"
```

The closing `EOF` must sit at column 0. An indented terminator does not close a `<<'EOF'` heredoc, and the shell
folds the rest of the command into the body without an error.

7. **Labels**: apply none. Pull requests in this repository carry no labels; `dependencies` and `javascript` belong
   to Dependabot. If the user names a label, confirm its spelling with `gh label list` and add it after the PR
   exists with `gh pr edit --add-label "<name>"`, never with `--label` on `gh pr create`, where one unknown name
   aborts the whole command.
8. **Return the PR URL** to the user, and say that the unit and e2e suites have not run in CI yet: a maintainer
   starts them by commenting `/test` on the pull request. Do not post that comment yourself unless the user asks.
   It runs the pull request's code with the API key in scope, which makes it a reviewer's decision.

## Description

Four headings, in this order. Never delete one; write "None" where nothing applies. One line per bullet.

```markdown
## What

`v2.workspaces.agents` covers the v2 native-agent routes (`/api/v2/workspaces/{slug}/agents/`, added in
makeplane/plane-ee#12505): `list`, `iterate`, `retrieve`, `findByName`, `create` and `update`.

Types: `Agent`, `CreateAgent`, `UpdateAgent`.

## Behaviour

- **Breaking:** none.
- `UpdateAgent.expected_updated_at` is the `updated_at` you read; a stale one answers 409 `agent_changed`.

## Tests

`tests/unit/v2/agents.test.ts`: filters, create and update bodies, the 409, `findByName`.

Run locally: `pnpm test:unit`, `pnpm build`, `pnpm check:types`, `pnpm check:lint` and `pnpm check:format` pass.
Not verified: no run against a live API.

## Release

No version bump here; it goes in its own release PR. Merge after makeplane/plane-ee#12505 is on `preview`, and
publish only after that API is released, or the new methods answer 404.
```

- **What** — the public surface in a caller's terms: the attribute path and its methods, the exported types, and the
  API routes they cover, with the plane-ee pull request that added those routes when you know it. For a fix, write
  `**Was:**` and `**Now:**`. This is not a file list and not a commit log.
- **Behaviour** — what a caller observes that the signatures do not say. The first bullet is always `**Breaking:**`,
  built from **What the change reaches** below: each incompatible change and the one-line migration, or `none`.
- **Tests** — the tests added or changed and the cases they cover; for a bug fix, the test that fails without it.
  Then `Run locally:` with only the gates that ran in this session, then `Not verified:` with every gap.
  `pnpm test:e2e` skips every live suite unless `PLANE_BASE_URL`, `PLANE_API_KEY` and `TEST_WORKSPACE_SLUG` are set
  (jest loads them from `.env`), so read the skipped count in its summary. A run in which the live suites were
  skipped verified nothing: write "no run against a live API".
- **Release** — the version is never bumped in a feature PR. State any ordering against the API: which plane-ee
  pull request must be on `preview` before this merges, and what callers see if the SDK is published first.

Strip template comments from the final body, and do not wrap the body in a code fence when passing it to `gh`.

## What the change reaches

The consumers of an SDK are outside the repository, so `git grep` cannot find them. Sweep the public surface
instead: the snapshot diff from step 2 lists every export whose name or shape changed, and this table says what a
changed file reaches beyond itself.

In that diff a removed line is a breaking change. A line whose hash changed only says the shape changed, so open
the declaration: a new optional field, method, navigation property or `FIELDS` key is not breaking; a removed or
renamed member, a changed parameter list or a changed return type is.

| The diff touches                                  | It reaches                                                                 | Breaking when                                                |
| ------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `src/api/v2/kernel/`                              | every v2 resource; name the verb (`list`, `iterate`, bulk, bridge, loaded) | what a kernel method sends or returns changes                |
| a resource class under `src/api/v2/`              | that resource called flat, and through the loaded row that owns it         | a method is renamed or removed, or its leading path ids move |
| `src/api/v2/loaded/`                              | the navigation properties on fetched rows                                  | a navigation property is renamed or removed                  |
| `src/api/v2/generated/constants.ts`               | every type derived from `FIELDS`, `ORDER_BY`, `EXPAND` and the filters     | the golden dropped or renamed an operation the SDK exposes   |
| `src/models/`                                     | the types every caller compiles against                                    | a field is removed, renamed, or its type narrowed            |
| `src/index.ts`, `src/api/v2/index.ts`             | the export surface                                                         | an export is removed or renamed                              |
| `src/api/BaseResource.ts`, `src/Configuration.ts` | every v1 resource, every client                                            | request construction, auth headers or defaults change        |
| `src/errors/`                                     | every caller's `catch` and `instanceof`                                    | the class hierarchy or an error's fields change              |

A change that reaches more than its own file gets a test at the place it reaches, or a line under `Not verified:`.

## Common mistakes

- Summarizing only the latest commit instead of every commit on the branch.
- Listing files under **What** where a method, type or route belongs.
- Leaving `**Breaking:**` out because the change "is small". A renamed method is breaking at any size.
- Claiming a live API run that did not happen, or reciting a pass count that this session did not produce.
- Bumping `version` in `package.json` in a feature PR.
- Hand-editing `src/api/v2/generated/constants.ts` or the snapshot to make a gate pass. Regenerate them.
- Applying a label nobody asked for.
- Posting `/test` on the pull request without being asked, or reading green static checks as "tests pass".
- Wrapping the PR body in a code fence, or indenting the closing `EOF`.
