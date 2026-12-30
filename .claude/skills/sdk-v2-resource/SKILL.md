---
name: sdk-v2-resource
description: Use when adding or extending a resource on the v2 surface of the Plane Node SDK (client.v2, under src/api/v2/), such as a new resource class, sub-resource, membership bridge, method, filter, sort order or field for an api_v2 route. Also when the plane-ee OpenAPI golden changed and src/api/v2/generated/constants.ts must be regenerated, when a rule sweep under tests/unit/v2/ fails after such a change, or when the types-bundle snapshot check or the v2-golden-drift CI job is red.
---

# v2 resource (SDK side)

This is the SDK half of a v2 API change. The plane-ee skill `api-v2-endpoint` adds the route to the Django API and
regenerates the OpenAPI golden; this skill exposes that route on `client.v2`.

**The authoritative architecture is `CLAUDE.md`, sections "API v2" and "The sweeps". Read both first.** This skill
routes by archetype and sequences the work. It does not restate the rules, and where the two disagree `CLAUDE.md`
and the sweeps win.

Non-negotiables:

- **Never type into `src/api/v2/generated/constants.ts`.** Every line in it is output of `pnpm codegen:v2`.
- **Build from the golden, never down from a copy.** Take each params type from the entries for your own operation
  (`FILTERS`, `ORDER_BY`, `FIELDS`, `EXPAND`). The sweeps catch a filter you left out and a wrong `order_by` enum.
  They do not catch a surplus filter or a `fields` type left over from a neighbour: nothing fails, and the server
  ignores the filter.
- **Path ids are leading positional parameters, in URL order**, named as the URL names them with `_id` dropped and
  the rest camel-cased: `{project_id}` is `project`, `{work_item_id}` is `workItem`. The row's own id comes last,
  as the singular noun with no suffix (`cycle`, `sticky`), and reaches the kernel as `pk`. No v2 method takes a
  `workspaceSlug` or `project` option.
- **A method that accepts `fields` narrows its return type**: a narrowing overload, a general overload, then the
  implementation. A method that cannot narrow must not advertise `fields`.
- **Fix the resource, never an exception list.** Every exception list in the sweeps is ratcheted and may only
  shrink.
- "Work Item", never "Issue". Every URL template ends with `/`. Files under `src/api/v2/` and `src/models/v2/` are
  PascalCase like their neighbours; test files are kebab-case.

## Pick the archetype

Copy the shape from the reference file, then replace every name, operation id and params field from the golden.

| The route is…                                            | Base                 | Copy the shape from                                           |
| -------------------------------------------------------- | -------------------- | ------------------------------------------------------------- |
| a CRUD collection with no children (workspace band)      | `V2Resource`         | `src/api/v2/Stickies.ts`                                      |
| the same in the project band, with upsert and bulk       | `V2Resource`         | `src/api/v2/States.ts`                                        |
| read-only (list and retrieve)                            | `V2Resource`         | `src/api/v2/AuditLogs.ts`                                     |
| a singleton with no id of its own (retrieve, update)     | `V2Resource`         | `src/api/v2/Features.ts`                                      |
| a collection whose rows own a child, a bridge included   | `LoadsNavigableRows` | `src/api/v2/Cycles/index.ts` and `src/api/v2/loaded/Cycle.ts` |
| a child with its own id, or a method at a URL of its own | `V2Resource`         | `src/api/v2/Dashboards/Widgets.ts` (uses `extraPaths`)        |
| a membership bridge (`add` and `remove` ids)             | `V2Resource`         | `src/api/v2/Cycles/WorkItems.ts`                              |
| a grouping node that consumes no path id                 | plain class          | `src/api/v2/Wiki.ts`                                          |

A resource that owns any child is navigable, so it extends `LoadsNavigableRows`, not `V2Resource`. It is a
directory (`Cycles/index.ts` plus one file per child); a resource without children is a file.

## Steps

### 1. Bring your route's constants in

The golden is plane-ee's `apps/api/plane/api/v2/core/schema/openapi/` on the `preview` branch, or on the branch of
the plane-ee pull request that adds your route if it has not merged. A release branch is a different golden. Read
your route there: `paths/` holds one JSON shard per tag with each operation's id, parameters and request body, and
`components.json` holds the schemas with their required fields.

```bash
pnpm codegen:v2 ../plane-ee/apps/api/plane/api/v2/core/schema/openapi
git diff --stat src/api/v2/generated/constants.ts
```

- **Spell the path exactly like that.** The generator writes the path it was given into the file header, relative to
  the repository root. If plane-ee is checked out somewhere else, link it first with
  `ln -s <path-to-plane-ee> ../plane-ee`.
- **Expect the diff to be far larger than your route, and stop there.** The committed file holds only the operations
  the SDK implements, because `tests/unit/v2/operations-coverage.test.ts` requires every operation id in it to be
  declared by a resource class. The golden holds many more, so a plain regeneration brings in every operation the
  SDK has not implemented, and that sweep fails on each one.
- **Ask the user which they want before committing anything from that diff:**
  1. Carry only your route's operations, as earlier pull requests did. Keep the generated hunks that belong to your
     operations with `git add -p src/api/v2/generated/constants.ts`, then drop the rest with
     `git restore src/api/v2/generated/constants.ts`. The kept lines are generator output; none is typed.
  2. Catch the whole file up to the golden, which obliges this change to implement every operation it adds.

  Do not choose for them, and do not push a catch-up through inside a feature.

The `v2-golden-drift` job in CI would regenerate from `preview` and compare bytes. It runs only when the repository
has the plane-ee checkout token and has been skipped without it, so a green pull request does not prove the
constants match the golden. If it is red, the committed file and `preview` disagree: that is the same question as
above, so take it to the user.

### 2. Write the model

`src/models/v2/<Entity>.ts`, exported from `src/models/v2/index.ts`.

- The read model marks every field except `id` optional: `?fields=` and collection deferral can omit any of them.
- `Create<Entity>` is its own interface, written from the golden's request schema, with required fields required.
  `Update<Entity>` is `Partial<Create<Entity>>`. Derive neither from the read model: every read field is optional,
  so a `Pick` would make a required body field optional and no sweep would notice.
- Hold only what the API publishes. A field the golden does not list does not go in the model.
- A field with the same name as a child resource cannot coexist with that navigation property. Rename the
  navigation key and record it in `NAVIGATION_ALIASES` in `tests/unit/v2/loaded-navigation.test.ts`, as
  `Estimate.points` and `estimatePoints` did. That map is a record of renames, not an exception list.

### 3. Write the resource class

`src/api/v2/<Resource>.ts`, declaring:

- `path`: the golden's collection path without the `/api/v2` prefix and without `{pk}`, placeholders spelled as the
  golden spells them. For example `/workspaces/{slug}/projects/{project_id}/widgets/`.
- `operations`: method name to golden operation id, typed `Record<string, AnyOperationId>` with `AnyOperationId`
  imported from `./kernel/resource`. The sweep reads it in both directions: a public method with no entry is
  silently exempt from every other sweep, and an operation id you brought in with no method fails. So expose every
  operation your route has, in this change.
- `List<Resource>Params`, built from the golden: `fields` typed off `FIELDS`, `order_by` off `ORDER_BY`, every
  filter in `FILTERS` for the operation, and the paging knobs (`offset`, `per_page`, `paginate`, `cursor`, `count`).
  `iterate` takes `Omit<List<Resource>Params, "offset" | "count">`.
- `<Entity>FieldsParams` on every single-row method whose operation has a `FIELDS` entry (`retrieve`, `create`,
  `update`, `upsert`), with `expand` typed off `EXPAND` wherever the golden lists one.
- Methods that delegate to the `do*` helpers in `src/api/v2/kernel/resource.ts`, the same ones your reference file
  uses. Do not build a URL or call the transport yourself.
- `extraPaths` only where your reference file uses it. An action on a row (`{pk}/<verb>/`) needs none, and
  `tests/unit/v2/extra-paths.test.ts` rejects an override that the method does not route through.
- Only the verbs the API has. A route with no delete gets no `delete`.
- `findByName` (or the matching `findBy*`) when the list operation filters on that key, through `doFindOne`.
- JSDoc on the general overload, saying what a caller needs that the signature does not.

### 4. Attach it where its URL puts it

A resource sits at exactly one attribute path, the one its URL names.

1. In the parent (`src/api/v2/Workspaces.ts` for `/workspaces/{slug}/x/`, `src/api/v2/Projects.ts` for the project
   band, or the owning resource for a child): declare the public property, construct it in the constructor, and add
   it to `navigationOf`.
2. In the parent's file under `src/api/v2/loaded/`: add the navigation property to the parent's navigation
   interface. Copy a neighbour's doc comment verbatim: the sweep looks for the sentence saying that `fields`
   does **not** narrow the return type.
3. Export the class from `src/api/v2/index.ts`. If its file-local name is ambiguous (`Comments`, `Links`), export
   it under a qualified name and give the class a matching `publicName` static.
4. If your resource owns a child, it also needs what `Cycles` has: its own file under `src/api/v2/loaded/` (the ids
   tuple, the id-names constant, the navigation interface and the loaded row types), `loadedIdNames` on the class,
   every row-returning method routed through `load`, `loadPage` or `loadIterate`, the child re-exported from the
   directory's `index.ts`, and the id names and loaded types exported from the barrel beside `Cycle`'s.

### 5. Test it

- **Unit**, `tests/unit/v2/<resource>.test.ts`, nock-backed: copy the shape of `tests/unit/v2/agents.test.ts`.
  Cover each method's URL, query and body, an explicit `null` on update, an error the route can answer, and a
  projected call.
- **Live**, `tests/e2e/v2/<resource>.e2e.test.ts`: copy `tests/e2e/v2/stickies.e2e.test.ts` for the workspace
  band. A project-band suite gets a disposable project from `useV2Project` in `tests/e2e/v2/support/suite.ts`;
  `tests/e2e/v2/module-work-items.e2e.test.ts` is the bridge example. A licensed feature that may answer 402 sits
  out through `tests/e2e/v2/support/capability.ts`.

A live suite skips itself unless `PLANE_BASE_URL`, `PLANE_API_KEY` and `TEST_WORKSPACE_SLUG` are set; jest loads
them from `.env`. A green run in which everything skipped proves nothing, so read the skipped count before you
claim a live run. If the route is not deployed on the test server yet, say so in the pull request.

### 6. Run the sweeps and the build

```bash
pnpm test:unit
pnpm check:types
pnpm build
```

Each sweep failure names the class, the method and the rule. The table in `CLAUDE.md` says what each sweep refuses.

`pnpm build` ends with the types-bundle snapshot check, which fails on any change to the public export surface. Read
its report before accepting it:

- `+` lines are the names you added.
- `~` lines are exports whose shape changed. A new resource always grows `FIELDS`, `ORDER_BY` and `EXPAND`, the
  parent class and the parent's navigation interface, so those are expected.
- Any other `~` line, and any `-` line, is an existing export that changed or disappeared. Find out why before
  accepting it, and say so in the pull request if a caller could notice.
- A reported collision means a new v2 type shares its bare name with a v1 export. Fix it in `src/index.ts` the way
  the neighbours do, with the v2 type under a `V2`-prefixed alias, not by renaming the v1 type.

```bash
node scripts/check-types-bundle.mjs --write
pnpm check:types-bundle
```

Run the second command too: `--write` exits before the collision check and the bundle type-check.

Finish with `pnpm check:lint` and `pnpm check:format`.

### 7. Update the documents

- `docs/v2.md`: a sample only if the resource behaves in a way a user must be told. Every TypeScript fence in it is
  compiled against `src/` by `tests/unit/v2/readme-samples.test.ts`. `README.md` is installation and setup only,
  and `CONTRIBUTING.md` says where the published docs live.
- `docs/v2.md` and `CLAUDE.md` both state how many v2 resource classes the sweeps cover. Set both to the output of:

  ```bash
  grep -rhE '^export class \w+ extends (V2Resource|LoadsNavigableRows)' src/api/v2 | wc -l
  ```

Then open the pull request with the `create-pull-request` skill. The version is not bumped here.

## Common mistakes

- Committing a full regeneration of the constants, or trimming them, without asking the user which they want.
- Copying a neighbour's params type and deleting from it. A leftover filter or `fields` type fails nothing.
- Exposing two of a route's operations and leaving the rest for later. `operations-coverage` fails on each one.
- Declaring `fields` on a method and returning the full row type, or leaving `fields` off `retrieve` and `create`.
- Deriving `Create<Entity>` from the read model with `Pick`.
- Giving a resource a child and leaving it on `V2Resource`, or returning the bare read model from a navigable class.
- Attaching the resource in the parent's constructor but not in `navigationOf` and the `loaded/` interface.
- Naming a path id parameter `projectId` or `workspaceSlug` where the URL says `project` and `slug`.
- A `manage*` method for a membership route. Bridges are `add` and `remove` on a sub-resource named for the noun.
- Adding an entry to a sweep's exception list to get green.
- Regenerating from a plane-ee release branch, or from a path that is not `../plane-ee/...`.
- Reading every `~` line in the snapshot report as a breaking change, or accepting the report unread.
- Reporting e2e as passed when every live suite was skipped.
