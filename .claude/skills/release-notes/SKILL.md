---
name: release-notes
description: Use when cutting a release of the Plane Node SDK, opening or describing a release pull request from a release-X.Y.Z branch, bumping the version in package.json, or asked what has changed on main since the last published version.
---

# Release notes

A release of `@makeplane/plane-node-sdk` is one pull request: branch `release-<version>` into `main`, titled
`release: @makeplane/plane-node-sdk <version>`, whose own change is the `version` field in `package.json`. Feature
PRs never bump it. Publishing to npm is a human step after the merge.

## Steps

### 1. Settle the version

Use the version the user names. If they named none, show what is published and ask:

```bash
git fetch origin main --tags
npm view @makeplane/plane-node-sdk version
git describe --tags --abbrev=0 origin/main
```

The two answers should agree (`0.3.2` and `v0.3.2`). If they do not, the last release did not finish: say so
before going further. Do not choose between a patch and a minor bump yourself.

Then check that the release is not already open: `gh pr list --state open --head release-<version>`. If it is,
update that pull request's branch and description instead of opening a second one.

### 2. Collect what `main` has since that tag

```bash
git log v<previous>..origin/main --first-parent --format='%h %s'
```

`--first-parent` gives one line per merged pull request, whether it was squashed or merged. When a subject is terse,
read the pull request: `gh pr view <number> --json title,body`.

Pull requests merged into the release branch itself are not on `main` yet, so that log misses them. Add them:
`gh pr list --state merged --base release-<version>`.

### 3. Drop what a caller cannot observe

- `release:` commits and merge artifacts.
- CI, lint and test-only changes, unless they change what is published.
- Dependency bumps stay, grouped into a single bullet.

### 4. Find the breaking changes

```bash
git diff v<previous>..origin/main -- scripts/__fixtures__/types-bundle-exports.snapshot.txt
```

A removed line is a public export that is gone, and it goes under **Breaking** with its one-line migration. A line
whose hash changed only says the shape changed, so open the pull request that changed it: a new optional field,
method, navigation property or `FIELDS` key is not breaking; a removed or renamed member, a changed parameter list
or a changed return type is. Added lines are not breaking.

### 5. Write the bullets

One bullet per pull request: `- #<PR> [<WORK-ITEM-ID>] <what a caller can now do, naming the method or type>`.
Rewrite the commit subject into a plain sentence. Sections, in this order, with empty ones dropped:

| Section      | What goes in it                                                         |
| ------------ | ----------------------------------------------------------------------- |
| **Breaking** | a removed or renamed export, method or field; a changed parameter order |
| **Features** | `feat:` — a new resource, method, type or option                        |
| **Fixes**    | `fix:`, and the grouped dependency bullet                               |

### 6. Bump and open the pull request

Cut the branch from an up-to-date `main` and set `version` in `package.json`; nothing else in the repository
carries the version:

```bash
git checkout -b release-<version> origin/main
git commit -am "release: @makeplane/plane-node-sdk <version>"
git push -u origin release-<version>
```

Edit `package.json` between the first two commands. Run the gates (`pnpm check:lint`, `pnpm check:format`,
`pnpm check:types`, `pnpm build`, `pnpm test:unit`), then create the PR with `gh pr create --base main` and a
HEREDOC body in this shape:

```markdown
## What

Release **0.3.3** (npm has 0.3.2, tag `v0.3.2`).

### Changes since 0.3.2

**Features**

- #76 [PAI-2060] Workspace agents on the v2 client (`v2.workspaces.agents`): list, retrieve, create and update

**Fixes**

- #75 [WEB-10505] v2 link methods follow the API's changed request shape
- #81 Dependabot security alerts (axios, cross-spawn, semver)

## Proof

- `check:lint`, `check:format`, `check:types`, `build` and `test:unit` pass on `release-0.3.3`.

## Rollout

1. Merge this PR into `main`.
2. A maintainer runs the "Publish Node SDK to npm" workflow on `main`. It publishes and tags `v0.3.3`.
3. `v2.workspaces.agents` calls the API from makeplane/plane-ee#12505 and answers 404 until that is deployed.
```

Under **Rollout**, list every method that calls an API route not yet released, with the plane-ee pull request it
waits on. A feature PR's own **Release** heading is where that is recorded.

### 7. Stop

Return the PR URL, and say that the unit and e2e suites have not run in CI: a maintainer starts them by commenting
`/test` on the pull request. Do not post that comment, do not merge, do not run the publish workflow and do not run
`npm publish`. A published version cannot be taken back, so a maintainer does each of these.

## Common mistakes

- Bumping the version in a feature PR, or bumping it twice.
- Copying a commit subject verbatim instead of saying what a caller can now do.
- Dropping the pull request number or the work item ID from a bullet.
- Listing a method whose API route is not deployed yet without saying what it waits on.
- Counting from `git log` without `--first-parent`, which lists a merged branch's own commits a second time.
- Missing a breaking change because the commit was typed `feat:` or `fix:`. The snapshot diff decides, not the type.
- Listing an addition under **Breaking** because its snapshot hash changed.
- Opening a second release pull request while one for the same version is already open.
- Publishing, tagging or merging on the user's behalf.
