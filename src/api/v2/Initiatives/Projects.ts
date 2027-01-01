import { Page } from "../../../models/v2/common";
import { Project } from "../../../models/v2/Project";
import { EXPAND, FIELDS } from "../generated/constants";
import { AnyOperationId, V2Resource } from "../kernel/resource";

export type InitiativeProjectField = (typeof FIELDS)["initiatives_projects_list"][number];
export type InitiativeProjectExpand = (typeof EXPAND)["initiatives_projects_list"][number];

export interface ListInitiativeProjectsParams {
  fields?: readonly InitiativeProjectField[];
  expand?: readonly InitiativeProjectExpand[];
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/**
 * Projects on an initiative, reached flat as `v2.workspaces.initiatives.projects.list(slug, initiative)`,
 * or from a fetched initiative as `initiative.projects.list()`. `add`/`remove` silently skip
 * invalid/out-of-workspace ids.
 */
export class InitiativeProjects extends V2Resource<Project, never, never> {
  protected path = "/workspaces/{slug}/initiatives/{initiative_id}/projects/";
  protected operations: Record<string, AnyOperationId> = {
    list: "initiatives_projects_list",
    // One operation, two verbs — see `CycleWorkItems.operations`.
    add: "initiatives_projects",
    remove: "initiatives_projects",
  };

  /**
   * One page of the projects in the initiative; ones you can't see are left out.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<InitiativeProjectField, "all"> & keyof Project>(
    slug: string,
    initiative: string,
    params: ListInitiativeProjectsParams & { fields: readonly F[] }
  ): Promise<Page<Pick<Project, F | "id">>>;
  /** One page of the projects in the initiative; ones you can't see are left out. */
  list(slug: string, initiative: string, params?: ListInitiativeProjectsParams): Promise<Page<Project>>;
  list(slug: string, initiative: string, params?: ListInitiativeProjectsParams): Promise<Page<Project>> {
    return this.doList({ slug, initiative_id: initiative }, params as Record<string, unknown>);
  }

  /** Every project in the initiative, following pages automatically. */
  iterate<F extends Exclude<InitiativeProjectField, "all"> & keyof Project>(
    slug: string,
    initiative: string,
    params: Omit<ListInitiativeProjectsParams, "offset" | "count"> & { fields: readonly F[] }
  ): AsyncGenerator<Pick<Project, F | "id">>;
  /** Every project in the initiative, following pages automatically. */
  iterate(
    slug: string,
    initiative: string,
    params?: Omit<ListInitiativeProjectsParams, "offset" | "count">
  ): AsyncGenerator<Project>;
  iterate(
    slug: string,
    initiative: string,
    params?: Omit<ListInitiativeProjectsParams, "offset" | "count">
  ): AsyncGenerator<Project> {
    return this.doIterate({ slug, initiative_id: initiative }, params as Record<string, unknown>);
  }

  /** Add projects to the initiative (1..100 ids); resolves to their ids, the ones that were already on it included. */
  add(slug: string, initiative: string, projectIds: readonly string[]): Promise<string[]> {
    return this.doBridge("add", projectIds, { slug, initiative_id: initiative });
  }

  /** Remove projects from the initiative (1..100 ids); resolves to the ids actually removed. */
  remove(slug: string, initiative: string, projectIds: readonly string[]): Promise<string[]> {
    return this.doBridge("remove", projectIds, { slug, initiative_id: initiative });
  }
}
