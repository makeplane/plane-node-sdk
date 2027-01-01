import nock from "nock";
import { V2Namespace } from "../../../src/api/v2";
import { Configuration } from "../../../src/Configuration";

/** Options that change what a call does, beyond the row it is about. Each has to reach the wire under the API's name. */
const BASE = "https://api.example.com";
const WORKSPACE = "/api/v2/workspaces/acme";
const { workspaces } = new V2Namespace(new Configuration({ baseUrl: BASE, apiKey: "secret" }));
const { projects, customerProperties, wiki, workItemTypes, workItemProperties, projectTemplates } = workspaces;

afterEach(() => {
  expect(nock.pendingMocks()).toEqual([]);
  nock.cleanAll();
});

describe("delete options", () => {
  it.each([
    [
      "projects/ENG/work-item-properties/p1/",
      () => projects.workItemProperties.delete("acme", "ENG", "p1", { force: true }),
    ],
    ["work-item-properties/p1/", () => workItemProperties.delete("acme", "p1", { force: true })],
    ["customer-properties/p1/", () => customerProperties.delete("acme", "p1", { force: true })],
  ])("DELETE %s sends `force`", async (path, call) => {
    nock(BASE).delete(`${WORKSPACE}/${path}`).query({ force: "true" }).reply(204);
    await call();
  });

  it("archives the pages of a deleted collection when asked", async () => {
    nock(BASE).delete(`${WORKSPACE}/collections/c1/`).query({ archive_pages: "true" }).reply(204);
    await wiki.collections.delete("acme", "c1", { archive_pages: true });
  });
});

describe("collection page links", () => {
  const url = `${WORKSPACE}/collections/c1/pages/`;
  const link = { id: "m1", page_id: "pg1", collection_id: "c1" };

  it("adds pages and answers the links", async () => {
    nock(BASE)
      .post(url, { add: ["pg1"], include_memberships: true })
      .reply(200, { added: ["pg1"], removed: [], memberships: [link] });
    expect(await wiki.collections.pages.addWithMemberships("acme", "c1", ["pg1"])).toEqual([link]);
  });

  it("removes pages by link id and answers the page ids", async () => {
    nock(BASE)
      .post(url, { remove_membership_ids: ["m1"] })
      .reply(200, { added: [], removed: ["pg1"] });
    expect(await wiki.collections.pages.removeMemberships("acme", "c1", ["m1"])).toEqual(["pg1"]);
  });

  it("checks the number of ids before any request", async () => {
    await expect(wiki.collections.pages.addWithMemberships("acme", "c1", [])).rejects.toThrow(RangeError);
    await expect(wiki.collections.pages.removeMemberships("acme", "c1", [])).rejects.toThrow(RangeError);
  });
});

describe.each([
  [
    "projects/ENG/work-item-types/t1/properties/",
    (ids: string[], unlink: string[]) => projects.workItemTypes.properties.link("acme", "ENG", "t1", ids, { unlink }),
  ],
  [
    "work-item-types/t1/properties/",
    (ids: string[], unlink: string[]) => workItemTypes.properties.link("acme", "t1", ids, { unlink }),
  ],
])("replacing properties at %s", (path, replace) => {
  it("links and unlinks in one request", async () => {
    nock(BASE)
      .post(`${WORKSPACE}/${path}`, { add: ["p1"], remove: ["p2"] })
      .reply(200, { added: ["p1"], removed: ["p2"] });
    expect(await replace(["p1"], ["p2"])).toEqual(["p1"]);
  });

  it("can only unlink, but not do nothing", async () => {
    nock(BASE)
      .post(`${WORKSPACE}/${path}`, { add: [], remove: ["p2"] })
      .reply(200, { added: [], removed: ["p2"] });
    expect(await replace([], ["p2"])).toEqual([]);
    await expect(replace(["p1"], [])).rejects.toThrow(RangeError);
  });
});

it("answers a navigable project from a template", async () => {
  nock(BASE)
    .post(`${WORKSPACE}/project-templates/t1/use/`, { name: "Web", identifier: "WEB" })
    .reply(201, { id: "p-1", identifier: "WEB", name: "Web" })
    .get(`${WORKSPACE}/projects/WEB/states/`)
    .reply(200, { data: [{ id: "s1" }], pagination: { style: "offset" } });

  const project = await projectTemplates.use("acme", "t1", { name: "Web", identifier: "WEB" });
  expect((await project.states.list()).data).toEqual([{ id: "s1" }]);
});

describe("$loaded.present", () => {
  const row = { id: "p-1", identifier: "ENG", name: "Eng", project_lead: { id: "u1" }, states: [{ id: "s1" }] };
  const present = async (query: Record<string, string>, params: Parameters<typeof projects.retrieve>[2]) => {
    nock(BASE).get(`${WORKSPACE}/projects/ENG/`).query(query).reply(200, row);
    return [...(await projects.retrieve("acme", "ENG", params)).$loaded.present].sort();
  };

  it("holds every field that came back for `all`", async () => {
    expect(await present({ fields: "all" }, { fields: ["all"] })).toEqual(Object.keys(row).sort());
  });

  it("holds the expansions, which come back on top of `fields`", async () => {
    const params = { fields: ["name"], expand: ["states", "project_lead"] } as const;
    expect(await present({ fields: "name", expand: "states,project_lead" }, params)).toEqual([
      "id",
      "name",
      "project_lead",
      "states",
    ]);
  });
});
