import { Page } from "../../models/v2/common";
import { CreateWorkspaceState, State, StateGroup, UpdateWorkspaceState } from "../../models/v2/State";
import { FIELDS, ORDER_BY } from "./generated/constants";
import { AnyOperationId, V2Resource } from "./kernel/resource";

export type WorkspaceStateField = (typeof FIELDS)["workspace_states_list"][number];
export type WorkspaceStateOrderBy = (typeof ORDER_BY)["workspace_states_list"][number];

export interface ListWorkspaceStatesParams {
  fields?: readonly WorkspaceStateField[];
  name?: string;
  group?: StateGroup;
  group__in?: readonly StateGroup[];
  project_id?: string;
  external_id?: string;
  external_source?: string;
  search?: string;
  order_by?: WorkspaceStateOrderBy;
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/** `?fields=` on a single-row read or write. */
export interface WorkspaceStateFieldsParams {
  fields?: readonly WorkspaceStateField[];
}

/**
 * States across the workspace: the ones it shares with its projects, and the projects' own.
 *
 * `create` defines a state at the workspace level. A project's states stay on
 * `v2.workspaces.projects.states`, which also has `upsert`, the bulk writes and `markDefault`.
 */
export class WorkspaceStates extends V2Resource<State, CreateWorkspaceState, UpdateWorkspaceState> {
  protected path = "/workspaces/{slug}/states/";
  protected operations: Record<string, AnyOperationId> = {
    list: "workspace_states_list",
    retrieve: "workspace_states_retrieve",
    create: "workspace_states_create",
    update: "workspace_states_partial_update",
    delete: "workspace_states_destroy",
  };

  /**
   * One page of `State` rows. Use `iterate` to follow pages automatically.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<WorkspaceStateField, "all"> & keyof State>(
    slug: string,
    params: ListWorkspaceStatesParams & { fields: readonly F[] }
  ): Promise<Page<Pick<State, F | "id">>>;
  /** One page of `State` rows. Use `iterate` to follow pages automatically. */
  list(slug: string, params?: ListWorkspaceStatesParams): Promise<Page<State>>;
  list(slug: string, params?: ListWorkspaceStatesParams): Promise<Page<State>> {
    return this.doList({ slug }, params as Record<string, unknown>);
  }

  /** Every state in the workspace, following pages automatically. */
  iterate<F extends Exclude<WorkspaceStateField, "all"> & keyof State>(
    slug: string,
    params: Omit<ListWorkspaceStatesParams, "offset" | "count"> & { fields: readonly F[] }
  ): AsyncGenerator<Pick<State, F | "id">>;
  /** Every state in the workspace, following pages automatically. */
  iterate(slug: string, params?: Omit<ListWorkspaceStatesParams, "offset" | "count">): AsyncGenerator<State>;
  iterate(slug: string, params?: Omit<ListWorkspaceStatesParams, "offset" | "count">): AsyncGenerator<State> {
    return this.doIterate({ slug }, params as Record<string, unknown>);
  }

  retrieve<F extends Exclude<WorkspaceStateField, "all"> & keyof State>(
    slug: string,
    state: string,
    params: WorkspaceStateFieldsParams & { fields: readonly F[] }
  ): Promise<Pick<State, F | "id">>;
  retrieve(slug: string, state: string, params?: WorkspaceStateFieldsParams): Promise<State>;
  retrieve(slug: string, state: string, params?: WorkspaceStateFieldsParams): Promise<State> {
    return this.doRetrieve({ slug, pk: state }, params as Record<string, unknown>);
  }

  /** The one state with this name; throws if none or several match. */
  findByName(slug: string, name: string): Promise<State> {
    return this.doFindOne({ name }, { slug });
  }

  create<F extends Exclude<WorkspaceStateField, "all"> & keyof State>(
    slug: string,
    data: CreateWorkspaceState,
    params: WorkspaceStateFieldsParams & { fields: readonly F[] }
  ): Promise<Pick<State, F | "id">>;
  create(slug: string, data: CreateWorkspaceState, params?: WorkspaceStateFieldsParams): Promise<State>;
  create(slug: string, data: CreateWorkspaceState, params?: WorkspaceStateFieldsParams): Promise<State> {
    return this.doCreate(data, { slug }, params as Record<string, unknown>);
  }

  update<F extends Exclude<WorkspaceStateField, "all"> & keyof State>(
    slug: string,
    state: string,
    data: UpdateWorkspaceState,
    params: WorkspaceStateFieldsParams & { fields: readonly F[] }
  ): Promise<Pick<State, F | "id">>;
  update(slug: string, state: string, data: UpdateWorkspaceState, params?: WorkspaceStateFieldsParams): Promise<State>;
  update(slug: string, state: string, data: UpdateWorkspaceState, params?: WorkspaceStateFieldsParams): Promise<State> {
    return this.doUpdate(data, { slug, pk: state }, params as Record<string, unknown>);
  }

  delete(slug: string, state: string): Promise<void> {
    return this.doDelete({ slug, pk: state });
  }
}
