import nock from "nock";
import { Configuration } from "../../../src/Configuration";
import { WikiPages } from "../../../src/api/v2/WikiPages";
import { V2Transport } from "../../../src/api/v2/kernel/transport";
import { NoMatchFoundError } from "../../../src/errors/PlaneApiError";

const BASE = "https://api.example.com";
const SLUG = "acme";

const makePages = () => new WikiPages(new V2Transport(new Configuration({ baseUrl: BASE, apiKey: "secret" })));

afterEach(() => nock.cleanAll());

describe("WikiPages (v2, workspace-scoped)", () => {
  const collection = `/api/v2/workspaces/${SLUG}/pages/`;

  it("lists every page in the workspace", async () => {
    nock(BASE)
      .get(collection)
      .reply(200, { data: [{ id: "p1" }, { id: "p2" }], pagination: { style: "offset" }, next: null });
    const page = await makePages().list(SLUG);
    expect(page.data).toHaveLength(2);
  });

  it("iterates every page in the workspace across pages", async () => {
    nock(BASE)
      .get(collection)
      .reply(200, { data: [{ id: "p1" }], pagination: { style: "offset" }, next: 1 });
    nock(BASE)
      .get(collection)
      .query({ offset: "1" })
      .reply(200, { data: [{ id: "p2" }], pagination: { style: "offset" }, next: null });

    const ids: string[] = [];
    for await (const p of makePages().iterate(SLUG)) ids.push(p.id);
    expect(ids).toEqual(["p1", "p2"]);
  });

  it("retrieves one workspace page via a different path template than the project-scoped detail", async () => {
    nock(BASE).get(`${collection}p1/`).reply(200, { id: "p1", is_global: true });
    const fetched = await makePages().retrieve(SLUG, "p1");
    expect(fetched.is_global).toBe(true);
  });

  it("creates, updates, deletes a workspace-level page", async () => {
    nock(BASE).post(collection, { name: "Handbook" }).reply(201, { id: "wp1", name: "Handbook" });
    nock(BASE).patch(`${collection}wp1/`, { name: "Handbook v2" }).reply(200, { id: "wp1", name: "Handbook v2" });
    nock(BASE).delete(`${collection}wp1/`).reply(204);

    const pages = makePages();
    const created = await pages.create(SLUG, { name: "Handbook" });
    expect(created.id).toBe("wp1");
    const updated = await pages.update(SLUG, "wp1", { name: "Handbook v2" });
    expect(updated.name).toBe("Handbook v2");
    await expect(pages.delete(SLUG, "wp1")).resolves.toBeUndefined();
  });

  it("rejects an unknown field on create before making the request", async () => {
    await expect(makePages().create(SLUG, { name: "X" }, { fields: ["nope" as never] })).rejects.toThrow(/nope/);
  });

  it("throws a clear error when the workspace slug is empty", async () => {
    await expect(makePages().list("")).rejects.toThrow(/needs the path id 'slug'/);
  });

  describe("findByName()", () => {
    it("scans client-side for the one exact match, with no ?name= on the request", async () => {
      const scope = nock(BASE)
        .get(collection)
        .query((actual) => !("name" in actual))
        .reply(200, {
          data: [
            { id: "p1", name: "Handbook" },
            { id: "p2", name: "Handbook Draft" },
          ],
          pagination: { style: "offset" },
        });

      const found = await makePages().findByName(SLUG, "Handbook");

      expect(scope.isDone()).toBe(true);
      expect(found.id).toBe("p1");
    });

    it("throws NoMatchFoundError when nothing matches", async () => {
      nock(BASE)
        .get(collection)
        .reply(200, { data: [{ id: "p1", name: "Handbook" }], pagination: { style: "offset" } });

      await expect(makePages().findByName(SLUG, "Nope")).rejects.toBeInstanceOf(NoMatchFoundError);
    });
  });

  // A create or update answers with what the save removed from `description_html`. The API
  // adds the key whatever `?fields=` says, and refuses it as a `fields` value.
  describe("removed_markup", () => {
    const removed = { tags: { iframe: 1 }, attributes: { p: ["onclick"] } };

    it("is typed on the row a create or update answers with, also when `fields` narrows it", async () => {
      nock(BASE).post(collection).reply(201, { id: "wp1", name: "Handbook", removed_markup: removed });
      nock(BASE).post(collection).query({ fields: "id" }).reply(201, { id: "wp1", removed_markup: removed });
      nock(BASE).patch(`${collection}wp1/`).query({ fields: "id" }).reply(200, { id: "wp1", removed_markup: removed });

      const pages = makePages();
      const created = await pages.create(SLUG, { name: "Handbook" });
      expect(created.removed_markup?.tags).toEqual({ iframe: 1 });

      const narrowed = await pages.create(SLUG, { name: "Handbook" }, { fields: ["id"] as const });
      expect(narrowed.removed_markup?.attributes).toEqual({ p: ["onclick"] });
      // @ts-expect-error `name` was not requested, so it is still not on the narrowed type
      expect(narrowed.name).toBeUndefined();

      const updated = await pages.update(SLUG, "wp1", { description_html: "<iframe></iframe>" }, { fields: ["id"] });
      expect(updated.removed_markup).toEqual(removed);
    });

    it("is not on the type of a row that a read returned", async () => {
      nock(BASE).get(`${collection}wp1/`).reply(200, { id: "wp1" });

      const row = await makePages().retrieve(SLUG, "wp1");

      // @ts-expect-error only a create or update answers with `removed_markup`
      expect(row.removed_markup).toBeUndefined();
    });
  });
});
