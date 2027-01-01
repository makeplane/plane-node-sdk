/**
 * The request each of these methods sends: verb, URL, query and body, matched exactly by nock.
 *
 * One table for the operations that arrived together with parity with the Python SDK. Most are thin
 * declarations over the kernel, which has its own tests, so what can be wrong here is the wiring: a
 * path, a verb, a body key. Anything with behaviour of its own has a test file of its own.
 */
import nock from "nock";
import { V2Namespace } from "../../../src/api/v2";
import { Configuration } from "../../../src/Configuration";

const BASE = "https://api.example.com";
const v2 = new V2Namespace(new Configuration({ baseUrl: BASE, apiKey: "secret" }));
const { workspaces } = v2;
const { projects } = workspaces;

const WS = "/api/v2/workspaces/acme";
const PROJECT = `${WS}/projects/ENG`;
const ITEM = `${PROJECT}/work-items/w1`;

const ROW = { id: "r1", name: "Row" };
const PAGE = { data: [ROW], pagination: { style: "offset" } };

type Method = "GET" | "POST" | "PATCH" | "DELETE";

interface Shape {
  call: () => Promise<unknown>;
  /** `METHOD url` */
  sends: `${Method} ${string}`;
  query?: Record<string, string>;
  body?: nock.DataMatcherMap;
  /** The reply; a 204 when left out. */
  answers?: unknown;
  /** What the call resolves to, when that is not the reply itself. */
  resolves?: unknown;
}

const SHAPES: Record<string, Shape> = {
  // Workspace states
  "states.list": {
    call: () => workspaces.states.list("acme", { group: "started", fields: ["name"] }),
    sends: `GET ${WS}/states/`,
    query: { group: "started", fields: "name" },
    answers: PAGE,
  },
  "states.retrieve": {
    call: () => workspaces.states.retrieve("acme", "s1"),
    sends: `GET ${WS}/states/s1/`,
    answers: ROW,
  },
  "states.create": {
    call: () => workspaces.states.create("acme", { name: "Todo", color: "#fff", group: "unstarted" }),
    sends: `POST ${WS}/states/`,
    body: { name: "Todo", color: "#fff", group: "unstarted" },
    answers: ROW,
  },
  "states.update": {
    call: () => workspaces.states.update("acme", "s1", { name: "Doing" }),
    sends: `PATCH ${WS}/states/s1/`,
    body: { name: "Doing" },
    answers: ROW,
  },
  "states.delete": { call: () => workspaces.states.delete("acme", "s1"), sends: `DELETE ${WS}/states/s1/` },

  // Page templates
  "pageTemplates.list": {
    call: () => workspaces.pageTemplates.list("acme", { scope: "all" }),
    sends: `GET ${WS}/page-templates/`,
    query: { scope: "all" },
    answers: PAGE,
  },
  "pageTemplates.update": {
    call: () => workspaces.pageTemplates.update("acme", "t1", { name: "RFC" }),
    sends: `PATCH ${WS}/page-templates/t1/`,
    body: { name: "RFC" },
    answers: ROW,
  },
  "projects.pageTemplates.list": {
    call: () => projects.pageTemplates.list("acme", "ENG"),
    sends: `GET ${PROJECT}/page-templates/`,
    answers: PAGE,
  },
  "projects.pageTemplates.delete": {
    call: () => projects.pageTemplates.delete("acme", "ENG", "t1"),
    sends: `DELETE ${PROJECT}/page-templates/t1/`,
  },

  // Project templates
  "projectTemplates.list": {
    call: () => workspaces.projectTemplates.list("acme"),
    sends: `GET ${WS}/project-templates/`,
    answers: PAGE,
  },
  "projectTemplates.copy": {
    call: () => workspaces.projectTemplates.copy("acme", "t1", { fields: ["name"] }),
    sends: `POST ${WS}/project-templates/copy/`,
    query: { fields: "name" },
    body: { template_id: "t1" },
    answers: ROW,
  },
  "projectTemplates.use": {
    call: () => workspaces.projectTemplates.use("acme", "t1", { name: "Web", identifier: "WEB", project_lead: "u1" }),
    sends: `POST ${WS}/project-templates/t1/use/`,
    body: { name: "Web", identifier: "WEB", project_lead: "u1" },
    answers: ROW,
  },

  // Teamspaces
  "teamspaces.members.list": {
    call: () => workspaces.teamspaces.members.list("acme", "t1"),
    sends: `GET ${WS}/teamspaces/t1/members/`,
    answers: PAGE,
  },
  "teamspaces.projects.list": {
    call: () => workspaces.teamspaces.projects.list("acme", "t1", { fields: ["name"] }),
    sends: `GET ${WS}/teamspaces/t1/projects/`,
    query: { fields: "name" },
    answers: PAGE,
  },

  // Lists on the membership bridges
  "customers.workItems.list": {
    call: () => workspaces.customers.workItems.list("acme", "c1", { customer_request_id: "q1" }),
    sends: `GET ${WS}/customers/c1/work-items/`,
    query: { customer_request_id: "q1" },
    answers: PAGE,
  },
  "customers.requests.workItems.add": {
    call: () => workspaces.customers.requests.workItems.add("acme", "c1", "q1", ["w1"]),
    sends: `POST ${WS}/customers/c1/requests/q1/work-items/`,
    body: { add: ["w1"] },
    answers: { added: ["w1"] },
    resolves: ["w1"],
  },
  "initiatives.projects.list": {
    call: () => workspaces.initiatives.projects.list("acme", "i1"),
    sends: `GET ${WS}/initiatives/i1/projects/`,
    answers: PAGE,
  },
  "initiatives.workItems.list": {
    call: () => workspaces.initiatives.workItems.list("acme", "i1"),
    sends: `GET ${WS}/initiatives/i1/work-items/`,
    answers: PAGE,
  },
  "releases.workItems.list": {
    call: () => workspaces.releases.workItems.list("acme", "r1"),
    sends: `GET ${WS}/releases/r1/work-items/`,
    answers: PAGE,
  },
  "releases.labels.listAttached": {
    call: () => workspaces.releases.labels.listAttached("acme", "r1", { paginate: "cursor", fields: ["name"] }),
    sends: `GET ${WS}/releases/r1/labels/`,
    query: { paginate: "cursor", fields: "name" },
    answers: PAGE,
  },

  // A project's releases
  "projects.releases.workItems.list": {
    call: () => projects.releases.workItems.list("acme", "ENG", "r1"),
    sends: `GET ${PROJECT}/releases/r1/work-items/`,
    answers: PAGE,
  },
  "projects.releases.workItems.add": {
    call: () => projects.releases.workItems.add("acme", "ENG", "r1", ["w1"]),
    sends: `POST ${PROJECT}/releases/r1/work-items/`,
    body: { add: ["w1"] },
    answers: { added: ["w1"] },
    resolves: ["w1"],
  },
  "projects.releases.labels.remove": {
    call: () => projects.releases.labels.remove("acme", "ENG", "r1", ["l1"]),
    sends: `POST ${PROJECT}/releases/r1/labels/`,
    body: { remove: ["l1"] },
    answers: { removed: ["l1"] },
    resolves: ["l1"],
  },
  "projects.releases.changelog.retrieve": {
    call: () => projects.releases.changelog.retrieve("acme", "ENG", "r1"),
    sends: `GET ${PROJECT}/releases/r1/changelog/`,
    answers: ROW,
  },
  "projects.releases.changelog.update": {
    call: () => projects.releases.changelog.update("acme", "ENG", "r1", { description_html: "<p>New</p>" }),
    sends: `PATCH ${PROJECT}/releases/r1/changelog/`,
    body: { description_html: "<p>New</p>" },
    answers: ROW,
  },

  // Work item pages and relation entries
  "workItems.pages.list": {
    call: () => projects.workItems.pages.list("acme", "ENG", "w1", { expand: ["page"] }),
    sends: `GET ${ITEM}/pages/`,
    query: { expand: "page" },
    answers: PAGE,
  },
  "workItems.pages.create": {
    call: () => projects.workItems.pages.create("acme", "ENG", "w1", { page_id: "p1" }),
    sends: `POST ${ITEM}/pages/`,
    body: { page_id: "p1" },
    answers: ROW,
  },
  "workItems.pages.delete": {
    call: () => projects.workItems.pages.delete("acme", "ENG", "w1", "l1"),
    sends: `DELETE ${ITEM}/pages/l1/`,
  },
  "workItems.relationEntries.list": {
    call: () => projects.workItems.relationEntries.list("acme", "ENG", "w1", { direction: "outward" }),
    sends: `GET ${ITEM}/relation-entries/`,
    query: { direction: "outward" },
    answers: PAGE,
  },
  "workItems.relationEntries.retrieve": {
    call: () => projects.workItems.relationEntries.retrieve("acme", "ENG", "w1", "e1"),
    sends: `GET ${ITEM}/relation-entries/e1/`,
    answers: ROW,
  },
  "workItems.relationEntries.create": {
    call: () =>
      projects.workItems.relationEntries.create("acme", "ENG", "w1", {
        direction: "inward",
        relation_definition_id: "d1",
        work_item_ids: ["w2"],
      }),
    sends: `POST ${ITEM}/relation-entries/`,
    body: { direction: "inward", relation_definition_id: "d1", work_item_ids: ["w2"] },
    answers: [ROW],
  },
  "workItems.relationEntries.delete": {
    call: () => projects.workItems.relationEntries.delete("acme", "ENG", "w1", "e1"),
    sends: `DELETE ${ITEM}/relation-entries/e1/`,
  },

  // Across the workspace's work items
  "workspaces.workItems.count": {
    call: () => workspaces.workItems.count("acme", { group_by: "priority", project_id__in: ["p1", "p2"] }),
    sends: `GET ${WS}/work-items/count/`,
    query: { group_by: "priority", project_id__in: "p1,p2" },
    answers: { total_count: 1, grouped_by: "priority", sub_grouped_by: null, grouped_counts: { high: { count: 1 } } },
  },
  "workspaces.workItems.search": {
    call: () => workspaces.workItems.search("acme", { query: "login", limit: 5 }, { fields: ["name"] }),
    sends: `POST ${WS}/work-items/search/`,
    query: { fields: "name" },
    body: { query: "login", limit: 5 },
    answers: { results: [ROW], has_more: false },
  },

  // Wiki collections
  "collections.pages.list": {
    call: () => workspaces.wiki.collections.pages.list("acme", "c1", { branch: true, parent_id: "p1" }),
    sends: `GET ${WS}/collections/c1/pages/`,
    query: { branch: "true", parent_id: "p1" },
    answers: PAGE,
  },
  "collections.pages.update": {
    call: () =>
      workspaces.wiki.collections.pages.update(
        "acme",
        "c1",
        "p1",
        { placement: { type: "after", target_page_id: "p2" } },
        { fields: ["page_id"] }
      ),
    sends: `PATCH ${WS}/collections/c1/pages/p1/`,
    query: { fields: "page_id" },
    body: { placement: { type: "after", target_page_id: "p2" } },
    answers: { id: "l1", page_id: "p1" },
  },
  "collections.members.create": {
    call: () => workspaces.wiki.collections.members.create("acme", "c1", { member_id: "u1", access: 2 }),
    sends: `POST ${WS}/collections/c1/members/`,
    body: { add: [{ member_id: "u1", access: 2 }], create_only: true },
    answers: { added: ["u1"], removed: [], memberships: [{ id: "m1" }] },
    resolves: { id: "m1" },
  },
  "collections.members.update": {
    call: () => workspaces.wiki.collections.members.update("acme", "c1", "m1", { access: 1 }, { expand: ["member"] }),
    sends: `PATCH ${WS}/collections/c1/members/m1/`,
    query: { expand: "member" },
    body: { access: 1 },
    answers: ROW,
  },
  "collections.members.removeMembership": {
    call: () => workspaces.wiki.collections.members.removeMembership("acme", "c1", "m1"),
    sends: `DELETE ${WS}/collections/c1/members/m1/`,
  },

  // Archiving, and project settings
  "cycles.archive": {
    call: () => projects.cycles.archive("acme", "ENG", "c1", { complete_running: true }),
    sends: `POST ${PROJECT}/cycles/c1/archive/`,
    body: { complete_running: true },
  },
  "cycles.unarchive": {
    call: () => projects.cycles.unarchive("acme", "ENG", "c1"),
    sends: `POST ${PROJECT}/cycles/c1/unarchive/`,
  },
  "modules.archive": {
    call: () => projects.modules.archive("acme", "ENG", "m1"),
    sends: `POST ${PROJECT}/modules/m1/archive/`,
  },
  "modules.unarchive": {
    call: () => projects.modules.unarchive("acme", "ENG", "m1"),
    sends: `POST ${PROJECT}/modules/m1/unarchive/`,
  },
  "projects.pages.archive": {
    call: () => projects.pages.archive("acme", "ENG", "p1"),
    sends: `POST ${PROJECT}/pages/p1/archive/`,
  },
  "projects.pages.unarchive": {
    call: () => projects.pages.unarchive("acme", "ENG", "p1"),
    sends: `POST ${PROJECT}/pages/p1/unarchive/`,
  },
  "wiki.pages.archive": {
    call: () => workspaces.wiki.pages.archive("acme", "p1"),
    sends: `POST ${WS}/pages/p1/archive/`,
  },
  "wiki.pages.unarchive": {
    call: () => workspaces.wiki.pages.unarchive("acme", "p1"),
    sends: `POST ${WS}/pages/p1/unarchive/`,
  },
  "projects.updateSettings": {
    call: () =>
      projects.updateSettings("acme", "ENG", { cycle_view: false, feature_settings: { is_epic_enabled: true } }),
    sends: `PATCH ${PROJECT}/settings/`,
    body: { cycle_view: false, feature_settings: { is_epic_enabled: true } },
    answers: { id: "p1", cycle_view: false },
  },
};

afterEach(() => {
  nock.cleanAll();
});

it.each(Object.entries(SHAPES))("%s", async (_name, shape) => {
  const [method, url] = shape.sends.split(" ") as [Method, string];
  const scope = nock(BASE)
    .intercept(url, method, shape.body ?? /^$/)
    .query(shape.query ?? {})
    .reply(shape.answers === undefined ? 204 : 200, shape.answers as nock.Body);

  const result = await shape.call();

  expect(scope.isDone()).toBe(true);
  expect(JSON.parse(JSON.stringify(result ?? null))).toEqual(shape.resolves ?? shape.answers ?? null);
});

describe("rows that became navigable", () => {
  it("reaches a teamspace's members from the fetched row", async () => {
    nock(BASE).get(`${WS}/teamspaces/t1/`).reply(200, ROW);
    const members = nock(BASE).get(`${WS}/teamspaces/r1/members/`).reply(200, PAGE);

    await (await workspaces.teamspaces.retrieve("acme", "t1")).members.list();
    expect(members.isDone()).toBe(true);
  });

  it("links work items from a customer request reached through its customer", async () => {
    nock(BASE).get(`${WS}/customers/c1/`).reply(200, { id: "c1" });
    nock(BASE).get(`${WS}/customers/c1/requests/`).reply(200, PAGE);
    const link = nock(BASE)
      .post(`${WS}/customers/c1/requests/r1/work-items/`, { add: ["w1"] })
      .reply(200, { added: ["w1"] });

    const customer = await workspaces.customers.retrieve("acme", "c1");
    const [request] = (await customer.requests.list()).data;
    expect(await request.workItems.add(["w1"])).toEqual(["w1"]);
    expect(link.isDone()).toBe(true);
  });
});

describe("an expanded relation that shares its name with a navigation property", () => {
  it("is answered under `$loaded.expanded`, and the property still navigates", async () => {
    nock(BASE)
      .get(`${PROJECT}/`)
      .query({ expand: "states" })
      .reply(200, { id: "p1", identifier: "ENG", states: [{ id: "s1", name: "Todo" }] });
    const states = nock(BASE).get(`${PROJECT}/states/`).reply(200, PAGE);

    const project = await projects.retrieve("acme", "ENG", { expand: ["states"] });

    expect(project.$loaded.expanded).toEqual({ states: [{ id: "s1", name: "Todo" }] });
    await project.states.list();
    expect(states.isDone()).toBe(true);
  });

  it("is empty when nothing was expanded", async () => {
    nock(BASE).get(`${PROJECT}/`).reply(200, { id: "p1", identifier: "ENG" });
    expect((await projects.retrieve("acme", "ENG")).$loaded.expanded).toEqual({});
  });
});
