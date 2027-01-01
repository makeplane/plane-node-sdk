import nock from "nock";
import { Configuration } from "../../../src/Configuration";
import { PageLabels } from "../../../src/api/v2/PageLabels";
import { WikiPages } from "../../../src/api/v2/WikiPages";
import { V2Transport } from "../../../src/api/v2/kernel/transport";

const BASE = "https://api.example.com";
const SLUG = "acme";
const PAGE = "pg-1";

const makeTransport = () => new V2Transport(new Configuration({ baseUrl: BASE, apiKey: "secret" }));
const make = () => new PageLabels(makeTransport());

afterEach(() => nock.cleanAll());

describe("PageLabels (v2, workspace catalog)", () => {
  const collection = `/api/v2/workspaces/${SLUG}/pages/labels/`;

  it("lists, creates, retrieves, updates, deletes a label definition", async () => {
    nock(BASE)
      .get(collection)
      .query({ order_by: "sort_order" })
      .reply(200, { data: [{ id: "lbl-1", name: "Spec" }], pagination: { style: "offset" } });
    expect((await make().list(SLUG, { order_by: "sort_order" })).data[0].name).toBe("Spec");

    const write = { name: "Spec", color: "#3b82f6" };
    nock(BASE)
      .post(collection, write)
      .reply(201, { id: "lbl-1", ...write });
    expect((await make().create(SLUG, write)).id).toBe("lbl-1");

    nock(BASE)
      .get(`${collection}lbl-1/`)
      .reply(200, { id: "lbl-1", ...write });
    expect((await make().retrieve(SLUG, "lbl-1")).color).toBe("#3b82f6");

    nock(BASE).patch(`${collection}lbl-1/`, { name: "RFC" }).reply(200, { id: "lbl-1", name: "RFC" });
    expect((await make().update(SLUG, "lbl-1", { name: "RFC" })).name).toBe("RFC");

    nock(BASE).delete(`${collection}lbl-1/`).reply(204);
    await expect(make().delete(SLUG, "lbl-1")).resolves.toBeUndefined();
  });

  it("finds a label by name with the server-side ?name= filter", async () => {
    const scope = nock(BASE)
      .get(collection)
      .query((q) => q.name === "Spec")
      .reply(200, { data: [{ id: "lbl-1", name: "Spec" }], pagination: { style: "offset" } });
    expect((await make().findByName(SLUG, "Spec")).id).toBe("lbl-1");
    expect(scope.isDone()).toBe(true);
  });
});

describe("PageLabels (v2, labels on one page)", () => {
  const perPage = `/api/v2/workspaces/${SLUG}/pages/${PAGE}/labels/`;

  it("lists the labels on a page at the per-page route", async () => {
    nock(BASE)
      .get(perPage)
      .query({ fields: "name", per_page: "10" })
      .reply(200, { data: [{ id: "lbl-1", name: "Spec" }], pagination: { style: "offset" } });
    const page = await make().listAttached(SLUG, PAGE, { fields: ["name"], per_page: 10 });
    expect(page.data[0].name).toBe("Spec");
  });

  it("adds then removes labels, posting {add} or {remove} to the per-page route", async () => {
    nock(BASE)
      .post(perPage, { add: ["lbl-1"] })
      .reply(200, { added: ["lbl-1"], removed: [] });
    expect(await make().add(SLUG, PAGE, ["lbl-1"])).toEqual(["lbl-1"]);

    nock(BASE)
      .post(perPage, { remove: ["lbl-1"] })
      .reply(200, { added: [], removed: ["lbl-1"] });
    expect(await make().remove(SLUG, PAGE, ["lbl-1"])).toEqual(["lbl-1"]);
  });
});

describe("navigable wiki page rows (v2)", () => {
  const pages = `/api/v2/workspaces/${SLUG}/pages/`;

  it("reaches a fetched page's labels with no id repeated", async () => {
    nock(BASE).get(`${pages}${PAGE}/`).reply(200, { id: PAGE, name: "Handbook" });
    const listed = nock(BASE)
      .get(`${pages}${PAGE}/labels/`)
      .reply(200, { data: [], pagination: { style: "offset" } });
    const added = nock(BASE)
      .post(`${pages}${PAGE}/labels/`, { add: ["lbl-1"] })
      .reply(200, { added: ["lbl-1"], removed: [] });

    const page = await new WikiPages(makeTransport()).retrieve(SLUG, PAGE);
    await page.labels.listAttached();
    await page.labels.add(["lbl-1"]);

    expect([listed.isDone(), added.isDone()]).toEqual([true, true]);
  });

  it("refuses to call the label catalog through a page row, rather than building a wrong URL", async () => {
    nock(BASE).get(`${pages}${PAGE}/`).reply(200, { id: PAGE });
    const page = await new WikiPages(makeTransport()).retrieve(SLUG, PAGE);
    expect(() => (page.labels as unknown as { list: () => unknown }).list()).toThrow(
      /does not take its leading parameters in the order \[slug, page\]/
    );
  });

  it("exposes the catalog flat as wiki.pages.labels", () => {
    expect(new WikiPages(makeTransport()).labels).toBeInstanceOf(PageLabels);
  });
});
