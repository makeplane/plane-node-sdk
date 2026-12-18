/**
 * Customer property options against a live workspace with Customers on:
 * create, list, retrieve, update, delete, and the 400 / 409 rules. Needs the API to carry the
 * options routes (SILO-1906). One disposable OPTION property holds every option and is
 * deleted in `afterAll`.
 */
import { PlaneApiError } from "../../../src/errors/PlaneApiError";
import { useCapability } from "./support/capability";
import { createV2Client } from "./support/client";
import { v2Env } from "./support/env";
import { uniqueName } from "./support/names";

const env = v2Env();
const maybe = env.ready ? describe : describe.skip;

maybe("CustomerPropertyOptions (v2 live)", () => {
  const client = createV2Client(env);
  const properties = client.v2.workspaces.customerProperties;
  const options = properties.options;
  const slug = env.workspaceSlug;
  let propertyId: string;
  let textPropertyId: string;
  // Options live behind the customers licence, so an unlicensed workspace answers 402.
  const capability = useCapability("FeatureFlag.CUSTOMERS is not enabled for this workspace");

  capability.beforeAll(async () => {
    propertyId = (await properties.create(slug, { display_name: uniqueName("cpo"), property_type: "OPTION" })).id;
    textPropertyId = (await properties.create(slug, { display_name: uniqueName("cpo-text"), property_type: "TEXT" }))
      .id;
  });

  afterAll(async () => {
    for (const id of [propertyId, textPropertyId]) {
      if (id) await properties.delete(slug, id).catch(() => undefined);
    }
  });

  const expectStatus = (promise: Promise<unknown>, status: number) =>
    expect(promise).rejects.toMatchObject<Partial<PlaneApiError>>({ status });

  capability.it("creates, retrieves, lists, patches and deletes an option", async () => {
    const created = await options.create(slug, propertyId, { name: "Gold", description: "Top tier" });
    expect(created.property_id).toBe(propertyId);
    expect(created.name).toBe("Gold");
    expect(created.is_active).toBe(true);

    const fetched = await options.retrieve(slug, propertyId, created.id);
    expect(fetched.id).toBe(created.id);

    const page = await options.list(slug, propertyId, { search: "Gold", per_page: 100 });
    expect(page.data.some((row) => row.id === created.id)).toBe(true);

    const seen: string[] = [];
    for await (const row of options.iterate(slug, propertyId, { per_page: 1 })) seen.push(row.id);
    expect(seen).toContain(created.id);

    const updated = await options.update(slug, propertyId, created.id, { description: "Renamed", is_active: false });
    expect(updated.description).toBe("Renamed");
    expect(updated.is_active).toBe(false);

    await options.delete(slug, propertyId, created.id);
    await expect(options.retrieve(slug, propertyId, created.id)).rejects.toThrow();
  });

  capability.it("is reachable from a fetched property and types the row's inline options", async () => {
    const created = await options.create(slug, propertyId, { name: uniqueName("nav") });
    const property = await properties.retrieve(slug, propertyId);

    expect(property.options?.some((option) => option.id === created.id)).toBe(true);
    expect((await property.propertyOptions.retrieve(created.id)).id).toBe(created.id);

    await options.delete(slug, propertyId, created.id);
  });

  capability.it("answers 400 when the property is not an OPTION property", async () => {
    await expectStatus(options.create(slug, textPropertyId, { name: "Nope" }), 400);
  });

  capability.it("answers 400 for a second default and for deactivating the default", async () => {
    const first = await options.create(slug, propertyId, { name: uniqueName("def-a"), is_default: true });
    try {
      await expectStatus(options.create(slug, propertyId, { name: uniqueName("def-b"), is_default: true }), 400);
      await expectStatus(options.update(slug, propertyId, first.id, { is_active: false }), 400);

      // Un-defaulting and deactivating in the same request is allowed.
      const updated = await options.update(slug, propertyId, first.id, { is_default: false, is_active: false });
      expect(updated.is_default).toBe(false);
      expect(updated.is_active).toBe(false);
    } finally {
      await options.delete(slug, propertyId, first.id).catch(() => undefined);
    }
  });

  capability.it("answers 409 for a duplicate option name", async () => {
    const name = uniqueName("dup");
    const first = await options.create(slug, propertyId, { name });
    try {
      await expectStatus(options.create(slug, propertyId, { name }), 409);
    } finally {
      await options.delete(slug, propertyId, first.id).catch(() => undefined);
    }
  });

  capability.it("answers 409 on delete when values are stored for the option", async () => {
    const option = await options.create(slug, propertyId, { name: uniqueName("used") });
    const customer = await client.v2.workspaces.customers.create(slug, { name: uniqueName("cpo-customer") });
    try {
      await client.v2.workspaces.customers.propertyValues.create(slug, customer.id, {
        values: { [propertyId]: [option.id] },
      });
      await expectStatus(options.delete(slug, propertyId, option.id), 409);
    } finally {
      await client.v2.workspaces.customers.delete(slug, customer.id).catch(() => undefined);
      await options.delete(slug, propertyId, option.id).catch(() => undefined);
    }
  });
});
