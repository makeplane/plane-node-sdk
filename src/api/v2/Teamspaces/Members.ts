import { Page } from "../../../models/v2/common";
import { WorkspaceMember } from "../../../models/v2/Member";
import { EXPAND, FIELDS } from "../generated/constants";
import { AnyOperationId, V2Resource } from "../kernel/resource";

export type TeamspaceMemberField = (typeof FIELDS)["teamspaces_members_list"][number];
export type TeamspaceMemberExpand = (typeof EXPAND)["teamspaces_members_list"][number];

export interface ListTeamspaceMembersParams {
  fields?: readonly TeamspaceMemberField[];
  expand?: readonly TeamspaceMemberExpand[];
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/**
 * The members of a teamspace, read-only: reached flat as `v2.workspaces.teamspaces.members.list(slug, teamspace)`,
 * or from a fetched teamspace as `teamspace.members.list()`.
 */
export class TeamspaceMembers extends V2Resource<WorkspaceMember, never, never> {
  protected path = "/workspaces/{slug}/teamspaces/{teamspace_id}/members/";
  protected operations: Record<string, AnyOperationId> = {
    list: "teamspaces_members_list",
  };

  /**
   * One page of the teamspace's members. `expand: ["member"]` includes each person's name and avatar.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<TeamspaceMemberField, "all"> & keyof WorkspaceMember>(
    slug: string,
    teamspace: string,
    params: ListTeamspaceMembersParams & { fields: readonly F[] }
  ): Promise<Page<Pick<WorkspaceMember, F | "id">>>;
  /** One page of the teamspace's members. `expand: ["member"]` includes each person's name and avatar. */
  list(slug: string, teamspace: string, params?: ListTeamspaceMembersParams): Promise<Page<WorkspaceMember>>;
  list(slug: string, teamspace: string, params?: ListTeamspaceMembersParams): Promise<Page<WorkspaceMember>> {
    return this.doList({ slug, teamspace_id: teamspace }, params as Record<string, unknown>);
  }

  /** Every member of the teamspace, following pages automatically. */
  iterate<F extends Exclude<TeamspaceMemberField, "all"> & keyof WorkspaceMember>(
    slug: string,
    teamspace: string,
    params: Omit<ListTeamspaceMembersParams, "offset" | "count"> & { fields: readonly F[] }
  ): AsyncGenerator<Pick<WorkspaceMember, F | "id">>;
  /** Every member of the teamspace, following pages automatically. */
  iterate(
    slug: string,
    teamspace: string,
    params?: Omit<ListTeamspaceMembersParams, "offset" | "count">
  ): AsyncGenerator<WorkspaceMember>;
  iterate(
    slug: string,
    teamspace: string,
    params?: Omit<ListTeamspaceMembersParams, "offset" | "count">
  ): AsyncGenerator<WorkspaceMember> {
    return this.doIterate({ slug, teamspace_id: teamspace }, params as Record<string, unknown>);
  }
}
