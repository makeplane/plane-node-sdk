---
name: branch-name
description: Use when starting a new branch or renaming one in the Plane Node SDK repository, before the first commit of a change, or when a branch name is missing the type prefix or work item ID that the create-pull-request skill reads the PR title from.
---

# Branch naming

A branch is `<type>/<work-item-id>-<short-description>`, cut from `main`. The `create-pull-request` skill reads the
PR title prefix back out of this name, so the work item ID sits directly after the type.

## Format

- All lowercase, hyphen-separated.
- The work item ID is lowercased here (`PAI-2060` becomes `pai-2060`) and uppercased again only in the PR title.
- The short description is 2–5 words in kebab-case and names the outcome (`v2-agents`), not the edit
  (`add-agents-file`). Skip filler words (`the`, `a`, `for`).

## Workflow

1. **Pick the type** — the same one the PR title will carry:
   - `feat` — a new resource, method, type or option
   - `fix` — a bug fix
   - `chore` — tooling, dependencies, config
   - `ci` — CI workflows only
   - `refactor` — restructuring with no change a caller can observe
   - `test` — tests only
   - `docs` — documentation only
   - `perf` — performance
2. **Find the work item ID.**
   - The user gave one, or pointed at a Plane work item (a URL or a title): use it.
   - Nothing was mentioned: ask. Never invent one.
   - The user says there is none (dependency bumps, CI and test-only changes often have none in this repo): drop
     the segment and use `<type>/<short-description>`.
3. **Write the short description.**
4. **Create the branch**, or rename the current one:

   ```bash
   git checkout -b <type>/<work-item-id>-<short-description>
   git branch -m <type>/<work-item-id>-<short-description>
   ```

5. **Return the branch name** to the user.

Leave a branch alone when it already has an upstream or was made by a worktree tool (a name such as
`<user>/<slug>`), unless the user asks for the rename. Renaming a pushed branch orphans its pull request.

A release branch is the one exception to the format: `release-<version>`, for example `release-0.3.3`. The
`release-notes` skill owns it.

## Examples

```text
feat/pai-2060-v2-agents
feat/web-9926-slider-rating-property-types
fix/pai-2144-v2-error-field-messages
fix/web-10505-catch-up-v2-api
chore/dependabot-sla-2026-11
```

The last one has no work item, so it has no ID segment.

## Common mistakes

- Putting the work item ID at the end instead of after the type, which breaks the PR title extraction.
- Using underscores or camelCase instead of hyphens.
- Keeping the work item ID uppercase inside the branch name.
- Inventing a work item ID, or a placeholder such as `web-0000`, because the user did not give one.
- Picking a type that the eventual PR title will not use.
- Writing a long, narrative description. Keep it scannable.
