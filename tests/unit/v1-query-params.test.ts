import nock from "nock";
import { PlaneClient } from "../../src/client/plane-client";

const BASE = "https://plane.test";
const WORKSPACE = "/api/v1/workspaces/acme";
const PROJECT = `${WORKSPACE}/projects/p1`;
const PAGE = { results: [] };

describe("v1 query parameters (offline)", () => {
  const client = new PlaneClient({ baseUrl: BASE, apiKey: "test-key" });

  afterEach(() => nock.cleanAll());

  const cases: [
    name: string,
    path: string,
    query: Record<string, string>,
    reply: object,
    call: () => Promise<unknown>,
  ][] = [
    [
      "workspace.getMembers",
      `${WORKSPACE}/members/`,
      { role_slug: "admin", is_bot: "false" },
      [],
      () => client.workspace.getMembers("acme", { role_slug: "admin", is_bot: false }),
    ],
    [
      "projects.getMembers",
      `${PROJECT}/project-members/`,
      { email: "dana", is_active: "true" },
      [],
      () => client.projects.getMembers("acme", "p1", { email: "dana", is_active: true }),
    ],
    [
      "cycles.list",
      `${PROJECT}/cycles/`,
      { status: "upcoming", per_page: "5" },
      PAGE,
      () => client.cycles.list("acme", "p1", { status: "upcoming", per_page: 5 }),
    ],
    [
      "customers.listCustomerIssues",
      `${WORKSPACE}/customers/c1/issues/`,
      { search: "login" },
      [],
      () => client.customers.listCustomerIssues("acme", "c1", { search: "login" }),
    ],
    [
      "intake.retrieve",
      `${PROJECT}/intake-issues/i1/`,
      { expand: "issue" },
      {},
      () => client.intake.retrieve("acme", "p1", "i1", { expand: "issue" }),
    ],
    [
      "releases.list",
      `${WORKSPACE}/releases/`,
      { order_by: "-created_at", per_page: "50", cursor: "50:1:0" },
      PAGE,
      () => client.releases.list("acme", { order_by: "-created_at", per_page: 50, cursor: "50:1:0" }),
    ],
    [
      "releases.labels.list",
      `${WORKSPACE}/releases/labels/`,
      { project_id: "p1" },
      PAGE,
      () => client.releases.labels.list("acme", { project_id: "p1" }),
    ],
    [
      "releases.tags.list",
      `${WORKSPACE}/releases/tags/`,
      { project_id: "p1" },
      PAGE,
      () => client.releases.tags.list("acme", { project_id: "p1" }),
    ],
    [
      "releases.itemLabels.list",
      `${WORKSPACE}/releases/r1/labels/`,
      { per_page: "50" },
      PAGE,
      () => client.releases.itemLabels.list("acme", "r1", { per_page: 50 }),
    ],
    [
      "workItems.retrieve",
      `${PROJECT}/work-items/w1/`,
      { expand: "state", fields: "id,name" },
      {},
      () => client.workItems.retrieve("acme", "p1", "w1", ["state"], ["id", "name"]),
    ],
    [
      "workItems.retrieveByIdentifier",
      `${WORKSPACE}/work-items/WEB-1/`,
      { expand: "state", fields: "id" },
      {},
      () => client.workItems.retrieveByIdentifier("acme", "WEB-1", ["state"], ["id"]),
    ],
    [
      "workItemRelationDefinitions.list",
      `${WORKSPACE}/work-item-relation-definitions/`,
      { is_active: "true", per_page: "50", cursor: "50:1:0" },
      PAGE,
      () => client.workItemRelationDefinitions.list("acme", { is_active: true, per_page: 50, cursor: "50:1:0" }),
    ],
  ];

  it.each(cases)("%s sends them", async (_name, path, query, reply, call) => {
    const scope = nock(BASE).get(path).query(query).reply(200, reply);
    await call();
    expect(scope.isDone()).toBe(true);
  });

  // Without the id the server links to the customer itself, and an unlink removes every link there is.
  it("links and unlinks a work item through one customer request", async () => {
    const scope = nock(BASE)
      .post(`${WORKSPACE}/customers/c1/issues/`, { issue_ids: ["w1"] })
      .query({ customer_request_id: "r1" })
      .reply(201, {})
      .delete(`${WORKSPACE}/customers/c1/issues/w1/`)
      .query({ customer_request_id: "r1" })
      .reply(204);
    await client.customers.linkIssuesToCustomer("acme", "c1", ["w1"], { customer_request_id: "r1" });
    await client.customers.unlinkIssueFromCustomer("acme", "c1", "w1", { customer_request_id: "r1" });
    expect(scope.isDone()).toBe(true);

    // The server takes an empty or missing id for none, and would remove every link.
    for (const id of ["", undefined as unknown as string]) {
      await expect(
        client.customers.unlinkIssueFromCustomer("acme", "c1", "w1", { customer_request_id: id })
      ).rejects.toThrow("customer_request_id is empty");
    }
  });

  it("links properties to a workspace work item type by id", async () => {
    const path = `${WORKSPACE}/work-item-types/t1/properties/`;
    nock(BASE)
      .post(path, { properties: ["p1", "p2"] })
      .reply(201)
      .get(path)
      .reply(200, ["p1", "p2"]);
    await client.workspaceWorkItemTypes.properties.create("acme", "t1", { properties: ["p1", "p2"] });
    await expect(client.workspaceWorkItemTypes.properties.list("acme", "t1")).resolves.toEqual(["p1", "p2"]);
  });

  it("types the running cycles as the bare array the API answers", async () => {
    nock(BASE)
      .get(`${PROJECT}/cycles/`)
      .query({ status: "current" })
      .reply(200, [{ id: "c1" }]);
    const cycles = await client.cycles.list("acme", "p1", { status: "current" });
    expect(cycles.map((cycle) => cycle.id)).toEqual(["c1"]);
  });
});
