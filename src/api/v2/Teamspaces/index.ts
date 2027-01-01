import { Page } from "../../../models/v2/common";
import { Teamspace, UpdateTeamspace, CreateTeamspace } from "../../../models/v2/Teamspace";
import { EXPAND, FIELDS, ORDER_BY } from "../generated/constants";
import { LoadedMeta, LoadsNavigableRows, NavigationFactories, owned } from "../kernel/loaded";
import { AnyOperationId } from "../kernel/resource";
import { V2Transport } from "../kernel/transport";
import { LoadedTeamspace, LoadedTeamspaceRow, TEAMSPACE_ID_NAMES, TeamspaceNavigation } from "../loaded/Teamspace";
import { TeamspaceMembers } from "./Members";
import { TeamspaceProjects } from "./Projects";

export type TeamspaceField = (typeof FIELDS)["teamspaces_list"][number];
export type TeamspaceOrderBy = (typeof ORDER_BY)["teamspaces_list"][number];
/** `teamspaces_list`'s only expand target — the teamspace's lead as a full member object instead of `lead_id`. */
export type TeamspaceExpand = (typeof EXPAND)["teamspaces_list"][number];

export interface ListTeamspacesParams {
  fields?: readonly TeamspaceField[];
  expand?: readonly TeamspaceExpand[];
  name?: string;
  lead_id?: string;
  search?: string;
  order_by?: TeamspaceOrderBy;
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/** `?fields=`/`?expand=` on a single-row read or write. */
export interface TeamspaceShapeParams {
  fields?: readonly TeamspaceField[];
  expand?: readonly TeamspaceExpand[];
}

/**
 * Teamspaces — named groups of members and projects.
 *
 * `members` and `projects` are read-only lists of full rows; change who and what is in a
 * teamspace through `member_ids`/`project_ids` on `create`/`update`. Every row-returning method
 * answers a {@link LoadedTeamspace}, so `teamspace.members.list()` repeats no id.
 */
export class Teamspaces extends LoadsNavigableRows<Teamspace, CreateTeamspace, UpdateTeamspace, TeamspaceNavigation> {
  protected path = "/workspaces/{slug}/teamspaces/";
  protected operations: Record<string, AnyOperationId> = {
    list: "teamspaces_list",
    retrieve: "teamspaces_retrieve",
    create: "teamspaces_create",
    update: "teamspaces_partial_update",
    delete: "teamspaces_destroy",
  };
  protected loadedIdNames = TEAMSPACE_ID_NAMES;

  /** The people in a teamspace — see {@link TeamspaceMembers}. */
  public members: TeamspaceMembers;
  /** The projects linked to a teamspace — see {@link TeamspaceProjects}. */
  public projects: TeamspaceProjects;

  constructor(transport: V2Transport) {
    super(transport);
    this.members = new TeamspaceMembers(transport);
    this.projects = new TeamspaceProjects(transport);
  }

  protected navigationOf(meta: LoadedMeta): NavigationFactories<TeamspaceNavigation> {
    const ids = meta.ids as [string, string];
    return {
      members: () => owned(this.members, ids, meta.idNames),
      projects: () => owned(this.projects, ids, meta.idNames),
    };
  }

  /**
   * One page of `Teamspace` rows. Use `iterate` to follow pages automatically.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<TeamspaceField, "all"> & keyof Teamspace>(
    slug: string,
    params: ListTeamspacesParams & { fields: readonly F[] }
  ): Promise<Page<LoadedTeamspaceRow<Pick<Teamspace, F | "id">>>>;
  /** One page of `Teamspace` rows. Use `iterate` to follow pages automatically. */
  list(slug: string, params?: ListTeamspacesParams): Promise<Page<LoadedTeamspace>>;
  async list(slug: string, params?: ListTeamspacesParams): Promise<Page<LoadedTeamspace>> {
    const page = await this.doList({ slug }, params as Record<string, unknown>);
    return this.loadPage(page, [slug], params?.fields);
  }

  /** Every teamspace, following pages automatically. */
  iterate<F extends Exclude<TeamspaceField, "all"> & keyof Teamspace>(
    slug: string,
    params: Omit<ListTeamspacesParams, "offset" | "count"> & { fields: readonly F[] }
  ): AsyncGenerator<LoadedTeamspaceRow<Pick<Teamspace, F | "id">>>;
  /** Every teamspace, following pages automatically. */
  iterate(slug: string, params?: Omit<ListTeamspacesParams, "offset" | "count">): AsyncGenerator<LoadedTeamspace>;
  iterate(slug: string, params?: Omit<ListTeamspacesParams, "offset" | "count">): AsyncGenerator<LoadedTeamspace> {
    return this.loadIterate(this.doIterate({ slug }, params as Record<string, unknown>), [slug], params?.fields);
  }

  retrieve<F extends Exclude<TeamspaceField, "all"> & keyof Teamspace>(
    slug: string,
    teamspace: string,
    params: { fields: readonly F[]; expand?: readonly TeamspaceExpand[] }
  ): Promise<LoadedTeamspaceRow<Pick<Teamspace, F | "id">>>;
  retrieve(slug: string, teamspace: string, params?: TeamspaceShapeParams): Promise<LoadedTeamspace>;
  async retrieve(slug: string, teamspace: string, params?: TeamspaceShapeParams): Promise<LoadedTeamspace> {
    const row = await this.doRetrieve({ slug, pk: teamspace }, params as Record<string, unknown>);
    return this.load(row, [slug], params?.fields);
  }

  /** The one teamspace with this name; throws if none or several match. */
  async findByName(slug: string, name: string): Promise<LoadedTeamspace> {
    return this.load(await this.doFindOne({ name }, { slug }), [slug]);
  }

  create<F extends Exclude<TeamspaceField, "all"> & keyof Teamspace>(
    slug: string,
    data: CreateTeamspace,
    params: TeamspaceShapeParams & { fields: readonly F[] }
  ): Promise<LoadedTeamspaceRow<Pick<Teamspace, F | "id">>>;
  create(slug: string, data: CreateTeamspace, params?: TeamspaceShapeParams): Promise<LoadedTeamspace>;
  async create(slug: string, data: CreateTeamspace, params?: TeamspaceShapeParams): Promise<LoadedTeamspace> {
    const row = await this.doCreate(data, { slug }, params as Record<string, unknown>);
    return this.load(row, [slug], params?.fields);
  }

  update<F extends Exclude<TeamspaceField, "all"> & keyof Teamspace>(
    slug: string,
    teamspace: string,
    data: UpdateTeamspace,
    params: TeamspaceShapeParams & { fields: readonly F[] }
  ): Promise<LoadedTeamspaceRow<Pick<Teamspace, F | "id">>>;
  update(
    slug: string,
    teamspace: string,
    data: UpdateTeamspace,
    params?: TeamspaceShapeParams
  ): Promise<LoadedTeamspace>;
  async update(
    slug: string,
    teamspace: string,
    data: UpdateTeamspace,
    params?: TeamspaceShapeParams
  ): Promise<LoadedTeamspace> {
    const row = await this.doUpdate(data, { slug, pk: teamspace }, params as Record<string, unknown>);
    return this.load(row, [slug], params?.fields);
  }

  delete(slug: string, teamspace: string): Promise<void> {
    return this.doDelete({ slug, pk: teamspace });
  }
}

export { TeamspaceMembers } from "./Members";
export type { ListTeamspaceMembersParams, TeamspaceMemberExpand, TeamspaceMemberField } from "./Members";
export { TeamspaceProjects } from "./Projects";
export type { ListTeamspaceProjectsParams, TeamspaceProjectExpand, TeamspaceProjectField } from "./Projects";
