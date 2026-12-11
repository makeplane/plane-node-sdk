import nock from "nock";
import { Configuration } from "../../../src/Configuration";
import { CustomerPropertyOptions } from "../../../src/api/v2/CustomerProperties/Options";
import { CustomerProperties } from "../../../src/api/v2/CustomerProperties";
import { V2Transport } from "../../../src/api/v2/kernel/transport";
import { PlaneApiError } from "../../../src/errors/PlaneApiError";

const BASE = "https://api.example.com";
const SLUG = "acme";
const PROPERTY = "prop-1";
const COLLECTION = `/api/v2/workspaces/${SLUG}/customer-properties/${PROPERTY}/options/`;

const makeTransport = () => new V2Transport(new Configuration({ baseUrl: BASE, apiKey: "secret" }));
const make = () => new CustomerPropertyOptions(makeTransport());

afterEach(() => nock.cleanAll());

describe("CustomerPropertyOptions (v2)", () => {
  it("lists one page of options", async () => {
    nock(BASE)
      .get(COLLECTION)
      .reply(200, {
        data: [{ id: "o1", property_id: PROPERTY, name: "Gold", is_default: true, sort_order: 65535 }],
        pagination: { style: "offset" },
        total_count: 1,
      });

    const page = await make().list(SLUG, PROPERTY);

    expect(page.data[0].name).toBe("Gold");
    expect(page.data[0].property_id).toBe(PROPERTY);
  });

  it("sends every query parameter the list route declares, and no fields", async () => {
    const scope = nock(BASE)
      .get(COLLECTION)
      .query({
        name: "Gold",
        is_active: "true",
        is_default: "false",
        external_id: "x1",
        external_source: "crm",
        search: "go",
        order_by: "-sort_order",
        offset: "20",
        per_page: "10",
        count: "true",
      })
      .reply(200, { data: [], pagination: { style: "offset" } });

    await make().list(SLUG, PROPERTY, {
      name: "Gold",
      is_active: true,
      is_default: false,
      external_id: "x1",
      external_source: "crm",
      search: "go",
      order_by: "-sort_order",
      offset: 20,
      per_page: 10,
      count: true,
    });

    expect(scope.isDone()).toBe(true);
  });

  it("rejects an unknown order_by before making the request", async () => {
    await expect(make().list(SLUG, PROPERTY, { order_by: "name" as never })).rejects.toThrow(
      /Unknown order_by 'name' for customer_property_options_list/
    );
  });

  it("spends a next_cursor by hand with paginate=cursor and cursor", async () => {
    const scope = nock(BASE)
      .get(COLLECTION)
      .query({ paginate: "cursor", cursor: "c1" })
      .reply(200, { data: [{ id: "o2" }], pagination: { style: "cursor" }, has_more: false, next_cursor: null });

    const page = await make().list(SLUG, PROPERTY, { paginate: "cursor", cursor: "c1" });

    expect(page.data[0].id).toBe("o2");
    expect(scope.isDone()).toBe(true);
  });

  it("iterates across offset pages", async () => {
    nock(BASE)
      .get(COLLECTION)
      .query((q) => q.offset === undefined || q.offset === "0")
      .reply(200, { data: [{ id: "o1" }], pagination: { style: "offset" }, next: 1 });
    nock(BASE)
      .get(COLLECTION)
      .query({ offset: "1" })
      .reply(200, { data: [{ id: "o2" }], pagination: { style: "offset" } });

    const ids: string[] = [];
    for await (const option of make().iterate(SLUG, PROPERTY)) ids.push(option.id);

    expect(ids).toEqual(["o1", "o2"]);
  });

  it("iterates across cursor pages", async () => {
    nock(BASE)
      .get(COLLECTION)
      .query({ paginate: "cursor" })
      .reply(200, { data: [{ id: "o1" }], pagination: { style: "cursor" }, has_more: true, next_cursor: "c1" });
    nock(BASE)
      .get(COLLECTION)
      .query({ paginate: "cursor", cursor: "c1" })
      .reply(200, { data: [{ id: "o2" }], pagination: { style: "cursor" }, has_more: false, next_cursor: null });

    const ids: string[] = [];
    for await (const option of make().iterate(SLUG, PROPERTY, { paginate: "cursor" })) ids.push(option.id);

    expect(ids).toEqual(["o1", "o2"]);
  });

  it("retrieves one option", async () => {
    nock(BASE).get(`${COLLECTION}o1/`).reply(200, { id: "o1", name: "Gold", external_id: null });

    const option = await make().retrieve(SLUG, PROPERTY, "o1");

    expect(option.external_id).toBeNull();
  });

  it("creates an option with a POST to the collection", async () => {
    nock(BASE)
      .post(COLLECTION, { name: "Gold", is_default: true, is_active: true })
      .reply(201, { id: "o1", name: "Gold", is_default: true, is_active: true });

    const option = await make().create(SLUG, PROPERTY, { name: "Gold", is_default: true, is_active: true });

    expect(option.id).toBe("o1");
  });

  it("patches any subset of the write fields", async () => {
    nock(BASE)
      .patch(`${COLLECTION}o1/`, { is_default: false, is_active: false })
      .reply(200, { id: "o1", is_default: false, is_active: false });

    const option = await make().update(SLUG, PROPERTY, "o1", { is_default: false, is_active: false });

    expect(option.is_active).toBe(false);
  });

  it("deletes on a 204", async () => {
    const scope = nock(BASE).delete(`${COLLECTION}o1/`).reply(204);

    await expect(make().delete(SLUG, PROPERTY, "o1")).resolves.toBeUndefined();
    expect(scope.isDone()).toBe(true);
  });

  it("finds one option by name, server-side", async () => {
    const scope = nock(BASE)
      .get(COLLECTION)
      .query({ name: "Gold", per_page: "2", count: "false" })
      .reply(200, { data: [{ id: "o1", name: "Gold" }], pagination: { style: "offset" } });

    expect((await make().findByName(SLUG, PROPERTY, "Gold")).id).toBe("o1");
    expect(scope.isDone()).toBe(true);
  });
});

describe("CustomerPropertyOptions (v2) — the API's refusals reach the caller as PlaneApiError", () => {
  const ONE = `${COLLECTION}o1/`;
  const refusals: {
    label: string;
    method: "get" | "post" | "patch" | "delete";
    url: string;
    status: number;
    detail: string;
    call: () => Promise<unknown>;
  }[] = [
    {
      label: "400 when the property is not an OPTION property",
      method: "post",
      url: COLLECTION,
      status: 400,
      detail: "Options can only be managed on OPTION properties.",
      call: () => make().create(SLUG, PROPERTY, { name: "Gold" }),
    },
    {
      label: "400 for a second default",
      method: "post",
      url: COLLECTION,
      status: 400,
      detail: "Only one option can be the default.",
      call: () => make().create(SLUG, PROPERTY, { name: "Silver", is_default: true }),
    },
    {
      label: "400 for is_active: false on the default option",
      method: "patch",
      url: ONE,
      status: 400,
      detail: "The default option cannot be inactive.",
      call: () => make().update(SLUG, PROPERTY, "o1", { is_active: false }),
    },
    {
      label: "409 for a duplicate option name",
      method: "post",
      url: COLLECTION,
      status: 409,
      detail: "An option with this name already exists.",
      call: () => make().create(SLUG, PROPERTY, { name: "Gold" }),
    },
    {
      label: "409 on delete when values are stored for the option",
      method: "delete",
      url: ONE,
      status: 409,
      detail: "Values are stored for this option.",
      call: () => make().delete(SLUG, PROPERTY, "o1"),
    },
    {
      label: "402 when Customers is not available in the workspace",
      method: "get",
      url: COLLECTION,
      status: 402,
      detail: "FeatureFlag.CUSTOMERS is not enabled for this workspace",
      call: () => make().list(SLUG, PROPERTY),
    },
  ];

  it.each(refusals)("surfaces $label", async ({ method, url, status, detail, call }) => {
    nock(BASE)[method](url).reply(status, { code: "invalid_request", detail });

    const error = await call().then(
      () => undefined,
      (e: unknown) => e
    );

    expect(error).toBeInstanceOf(PlaneApiError);
    expect((error as PlaneApiError).status).toBe(status);
    expect((error as PlaneApiError).message).toContain(detail);
  });
});

describe("reaching options from customer properties", () => {
  it("is attached flat as customerProperties.options", async () => {
    const properties = new CustomerProperties(makeTransport());
    nock(BASE)
      .get(COLLECTION)
      .reply(200, { data: [], pagination: { style: "offset" } });

    await properties.options.list(SLUG, PROPERTY);

    expect(properties.options).toBeInstanceOf(CustomerPropertyOptions);
  });

  it("types the row's own options field and reaches the child as propertyOptions", async () => {
    nock(BASE)
      .get(`/api/v2/workspaces/${SLUG}/customer-properties/${PROPERTY}/`)
      .reply(200, { id: PROPERTY, property_type: "OPTION", options: [{ id: "o1", name: "Gold", is_default: true }] });
    const scope = nock(BASE)
      .get(COLLECTION)
      .reply(200, { data: [{ id: "o1" }], pagination: { style: "offset" } });

    const property = await new CustomerProperties(makeTransport()).retrieve(SLUG, PROPERTY);

    // `options` is typed `CustomerPropertyOption[]`, so `is_default` is readable without a cast.
    expect(property.options?.[0].is_default).toBe(true);
    expect((await property.propertyOptions.list()).data[0].id).toBe("o1");
    expect(scope.isDone()).toBe(true);
  });
});
