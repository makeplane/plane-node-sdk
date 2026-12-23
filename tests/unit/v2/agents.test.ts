import nock from "nock";
import { Configuration } from "../../../src/Configuration";
import { Agents } from "../../../src/api/v2/Agents";
import { CreateAgent } from "../../../src/models/v2/Agent";
import { PlaneApiError } from "../../../src/errors/PlaneApiError";
import { V2Transport } from "../../../src/api/v2/kernel/transport";

const BASE = "https://api.example.com";
const SLUG = "acme";
const AGENT = {
  id: "a1",
  name: "Triage helper",
  updated_at: "2026-12-18T09:30:12.345678Z",
  triggers: [{ id: "t1", type: "workitem_created", config: { project_id__in: ["p1"] } }],
  resources: [{ id: "r1", name: "All projects", resource_type: "plane_project", resource_id: null }],
};

const makeResource = () => new Agents(new V2Transport(new Configuration({ baseUrl: BASE, apiKey: "secret" })));

afterEach(() => nock.cleanAll());

describe("Agents (v2)", () => {
  it("lists agents filtered by is_active and name", async () => {
    const scope = nock(BASE)
      .get("/api/v2/workspaces/acme/agents/")
      .query({ is_active: "true", name: "triage helper" })
      .reply(200, { data: [AGENT], pagination: { style: "offset" } });

    const page = await makeResource().list(SLUG, { is_active: true, name: "triage helper" });

    expect(scope.isDone()).toBe(true);
    expect(page.data[0].triggers?.[0].config).toEqual({ project_id__in: ["p1"] });
  });

  it("creates an agent with its triggers and resources", async () => {
    const body = {
      name: "Triage helper",
      triggers: [{ type: "workitem_created" }],
      resources: [{ name: "All projects", resource_type: "plane_project", config: { access: ["read"] } }],
    } satisfies CreateAgent;
    const scope = nock(BASE).post("/api/v2/workspaces/acme/agents/", body).reply(201, AGENT);

    const created = await makeResource().create(SLUG, body);

    expect(scope.isDone()).toBe(true);
    expect(created.resources?.[0].resource_id).toBeNull();
  });

  it("sends an explicit null and the read timestamp on update", async () => {
    const body = { model_id: null, max_credit_usage: 500, expected_updated_at: AGENT.updated_at };
    const scope = nock(BASE).patch("/api/v2/workspaces/acme/agents/a1/", body).reply(200, AGENT);

    await makeResource().update(SLUG, "a1", body);

    expect(scope.isDone()).toBe(true);
  });

  it("raises agent_changed when the agent changed after the read", async () => {
    nock(BASE).patch("/api/v2/workspaces/acme/agents/a1/").reply(409, {
      type: "about:blank",
      title: "Conflict",
      status: 409,
      code: "agent_changed",
      detail: "The agent was changed after it was read.",
    });

    const failure = await makeResource()
      .update(SLUG, "a1", { name: "Renamed", expected_updated_at: AGENT.updated_at })
      .catch((error: unknown) => error);

    expect(failure).toBeInstanceOf(PlaneApiError);
    expect((failure as PlaneApiError).status).toBe(409);
    expect((failure as PlaneApiError).code).toBe("agent_changed");
  });

  it("finds the one agent with a name in a single request", async () => {
    const scope = nock(BASE)
      .get("/api/v2/workspaces/acme/agents/")
      .query((query) => query.name === "Triage helper")
      .reply(200, { data: [AGENT], pagination: { style: "offset" } });

    const found = await makeResource().findByName(SLUG, "Triage helper");

    expect(scope.isDone()).toBe(true);
    expect(found.id).toBe("a1");
  });

  it("rejects an unknown field before making the request", async () => {
    await expect(makeResource().list(SLUG, { fields: ["priority"] as never })).rejects.toThrow();
  });
});
