import { Page } from "../../../models/v2/common";
import { Project } from "../../../models/v2/Project";
import { EXPAND, FIELDS } from "../generated/constants";
import { AnyOperationId, V2Resource } from "../kernel/resource";

export type TeamspaceProjectField = (typeof FIELDS)["teamspaces_projects_list"][number];
export type TeamspaceProjectExpand = (typeof EXPAND)["teamspaces_projects_list"][number];

export interface ListTeamspaceProjectsParams {
  fields?: readonly TeamspaceProjectField[];
  expand?: readonly TeamspaceProjectExpand[];
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/**
 * The projects linked to a teamspace, read-only: reached flat as
 * `v2.workspaces.teamspaces.projects.list(slug, teamspace)`, or from a fetched teamspace as
 * `teamspace.projects.list()`.
 */
export class TeamspaceProjects extends V2Resource<Project, never, never> {
  protected path = "/workspaces/{slug}/teamspaces/{teamspace_id}/projects/";
  protected operations: Record<string, AnyOperationId> = {
    list: "teamspaces_projects_list",
  };

  /**
   * One page of the projects linked to the teamspace; ones you can't see are left out.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<TeamspaceProjectField, "all"> & keyof Project>(
    slug: string,
    teamspace: string,
    params: ListTeamspaceProjectsParams & { fields: readonly F[] }
  ): Promise<Page<Pick<Project, F | "id">>>;
  /** One page of the projects linked to the teamspace; ones you can't see are left out. */
  list(slug: string, teamspace: string, params?: ListTeamspaceProjectsParams): Promise<Page<Project>>;
  list(slug: string, teamspace: string, params?: ListTeamspaceProjectsParams): Promise<Page<Project>> {
    return this.doList({ slug, teamspace_id: teamspace }, params as Record<string, unknown>);
  }

  /** Every project linked to the teamspace, following pages automatically. */
  iterate<F extends Exclude<TeamspaceProjectField, "all"> & keyof Project>(
    slug: string,
    teamspace: string,
    params: Omit<ListTeamspaceProjectsParams, "offset" | "count"> & { fields: readonly F[] }
  ): AsyncGenerator<Pick<Project, F | "id">>;
  /** Every project linked to the teamspace, following pages automatically. */
  iterate(
    slug: string,
    teamspace: string,
    params?: Omit<ListTeamspaceProjectsParams, "offset" | "count">
  ): AsyncGenerator<Project>;
  iterate(
    slug: string,
    teamspace: string,
    params?: Omit<ListTeamspaceProjectsParams, "offset" | "count">
  ): AsyncGenerator<Project> {
    return this.doIterate({ slug, teamspace_id: teamspace }, params as Record<string, unknown>);
  }
}
