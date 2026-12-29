/**
 * `sweepLeftoverProjects` deletes rows on a workspace every e2e run shares, so the one
 * narrowing that keeps a shifted clock off other runs' projects is pinned here, against
 * a mocked server, even though the helper lives under `tests/e2e/v2/support/`.
 */
import nock from "nock";
import { PlaneClient } from "../../../src/client/plane-client";
import { sweepLeftoverProjects, TEST_PROJECT_NAME_PREFIX } from "../../e2e/v2/support/project";

const BASE = "https://api.example.com";
const PROJECTS = "/api/v2/workspaces/acme/projects/";
const THIRTY_ONE_MINUTES_MS = 31 * 60 * 1000;

afterEach(() => nock.cleanAll());

/** Two live test projects from two different runs, both created just now. */
function mockTwoLiveProjects(): { mine: nock.Scope; theirs: nock.Scope } {
  const created_at = new Date().toISOString();
  nock(BASE)
    .get(PROJECTS)
    .query({ per_page: "100" })
    .reply(200, {
      data: [
        { id: "mine", identifier: "NSWE001", name: `${TEST_PROJECT_NAME_PREFIX}sweep-stale a`, created_at },
        { id: "theirs", identifier: "NCRU002", name: `${TEST_PROJECT_NAME_PREFIX}crud b`, created_at },
      ],
      pagination: { style: "offset" },
      next: null,
    });
  return {
    mine: nock(BASE).delete(`${PROJECTS}mine/`).reply(204),
    theirs: nock(BASE).delete(`${PROJECTS}theirs/`).reply(204),
  };
}

describe("sweepLeftoverProjects", () => {
  const client = new PlaneClient({ baseUrl: BASE, apiKey: "secret" });

  it("leaves another run's live project alone when a shifted clock is scoped to one project", async () => {
    const deletes = mockTwoLiveProjects();

    const swept = await sweepLeftoverProjects(client, "acme", Date.now() + THIRTY_ONE_MINUTES_MS, "mine");

    expect(swept).toBe(1);
    expect(deletes.mine.isDone()).toBe(true);
    expect(deletes.theirs.isDone()).toBe(false);
  });

  // Why the scope exists: the same clock, unscoped, reaches every run's project.
  it("sweeps every run's project under a shifted clock with no scope", async () => {
    const deletes = mockTwoLiveProjects();

    expect(await sweepLeftoverProjects(client, "acme", Date.now() + THIRTY_ONE_MINUTES_MS)).toBe(2);
    expect(deletes.theirs.isDone()).toBe(true);
  });

  it("sweeps nothing live under the real clock", async () => {
    const deletes = mockTwoLiveProjects();

    expect(await sweepLeftoverProjects(client, "acme")).toBe(0);
    expect(deletes.mine.isDone()).toBe(false);
    expect(deletes.theirs.isDone()).toBe(false);
  });
});
