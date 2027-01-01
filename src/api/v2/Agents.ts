import { Page } from "../../models/v2/common";
import { Agent, CreateAgent, UpdateAgent } from "../../models/v2/Agent";
import { FIELDS, ORDER_BY } from "./generated/constants";
import { AnyOperationId, V2Resource } from "./kernel/resource";

export type AgentField = (typeof FIELDS)["agents_list"][number];
export type AgentOrderBy = (typeof ORDER_BY)["agents_list"][number];

export interface ListAgentsParams {
  fields?: readonly AgentField[];
  is_active?: boolean;
  /** Exact name, any case. */
  name?: string;
  order_by?: AgentOrderBy;
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/** `?fields=` on a single-row read or write. */
export interface AgentFieldsParams {
  fields?: readonly AgentField[];
}

/**
 * A workspace's own AI agents, each with the triggers that start it and the resources it
 * is given. Admins and members read them; creating or changing one needs permission to
 * manage the workspace. There is no `delete`: an agent is removed in the web app.
 */
export class Agents extends V2Resource<Agent, CreateAgent, UpdateAgent> {
  protected path = "/workspaces/{slug}/agents/";
  protected operations: Record<string, AnyOperationId> = {
    list: "agents_list",
    retrieve: "agents_retrieve",
    create: "agents_create",
    update: "agents_partial_update",
  };

  /**
   * One page of `Agent` rows, newest first. Use `iterate` to follow pages automatically.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<AgentField, "all"> & keyof Agent>(
    slug: string,
    params: ListAgentsParams & { fields: readonly F[] }
  ): Promise<Page<Pick<Agent, F | "id">>>;
  /** One page of `Agent` rows, newest first. Rows leave out the instructions unless `fields` names them. */
  list(slug: string, params?: ListAgentsParams): Promise<Page<Agent>>;
  list(slug: string, params?: ListAgentsParams): Promise<Page<Agent>> {
    return this.doList({ slug }, params as Record<string, unknown>);
  }

  /** Every agent, following pages automatically. */
  iterate<F extends Exclude<AgentField, "all"> & keyof Agent>(
    slug: string,
    params: Omit<ListAgentsParams, "offset" | "count"> & { fields: readonly F[] }
  ): AsyncGenerator<Pick<Agent, F | "id">>;
  /** Every agent, following pages automatically. */
  iterate(slug: string, params?: Omit<ListAgentsParams, "offset" | "count">): AsyncGenerator<Agent>;
  iterate(slug: string, params?: Omit<ListAgentsParams, "offset" | "count">): AsyncGenerator<Agent> {
    return this.doIterate({ slug }, params as Record<string, unknown>);
  }

  retrieve<F extends Exclude<AgentField, "all"> & keyof Agent>(
    slug: string,
    agent: string,
    params: { fields: readonly F[] }
  ): Promise<Pick<Agent, F | "id">>;
  /** An agent by id, with its triggers, resources and instructions. */
  retrieve(slug: string, agent: string, params?: AgentFieldsParams): Promise<Agent>;
  retrieve(slug: string, agent: string, params?: AgentFieldsParams): Promise<Agent> {
    return this.doRetrieve({ slug, pk: agent }, params as Record<string, unknown>);
  }

  /** The one agent with this name, any case; throws if none or several match. */
  findByName(slug: string, name: string): Promise<Agent> {
    return this.doFindOne({ name }, { slug });
  }

  create<F extends Exclude<AgentField, "all"> & keyof Agent>(
    slug: string,
    data: CreateAgent,
    params: AgentFieldsParams & { fields: readonly F[] }
  ): Promise<Pick<Agent, F | "id">>;
  /** Create an agent, checked as the web app checks it. A 400 names each bad row by index (`triggers.1.config`). */
  create(slug: string, data: CreateAgent, params?: AgentFieldsParams): Promise<Agent>;
  create(slug: string, data: CreateAgent, params?: AgentFieldsParams): Promise<Agent> {
    return this.doCreate(data, { slug }, params as Record<string, unknown>);
  }

  update<F extends Exclude<AgentField, "all"> & keyof Agent>(
    slug: string,
    agent: string,
    data: UpdateAgent,
    params: AgentFieldsParams & { fields: readonly F[] }
  ): Promise<Pick<Agent, F | "id">>;
  /** Change an agent. With `data.expected_updated_at`, a change made by someone else since your read answers 409 `agent_changed`. */
  update(slug: string, agent: string, data: UpdateAgent, params?: AgentFieldsParams): Promise<Agent>;
  update(slug: string, agent: string, data: UpdateAgent, params?: AgentFieldsParams): Promise<Agent> {
    return this.doUpdate(data, { slug, pk: agent }, params as Record<string, unknown>);
  }
}
