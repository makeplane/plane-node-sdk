import type { Teamspace } from "../../../models/v2/Teamspace";
import type { TeamspaceMembers } from "../Teamspaces/Members";
import type { TeamspaceProjects } from "../Teamspaces/Projects";
import type { Loaded, Owned } from "../kernel/loaded";

/** The path ids a child of a teamspace row needs, in URL order. Teamspaces are workspace-scoped. */
export type TeamspaceIds = [slug: string, teamspace: string];

/** The parameter names behind {@link TeamspaceIds}, in the same order. */
export const TEAMSPACE_ID_NAMES = ["slug", "teamspace"] as const;

/** Everything a fetched teamspace can reach: its members and its projects. */
export interface TeamspaceNavigation {
  /**
   * TeamspaceMembers with this row's ids already supplied.
   *
   * `fields` is accepted here and does **not** narrow the return type: TypeScript erases a
   * method's type parameter when it infers through `Owned`'s conditional, so a navigated
   * call answers the full row. Call the resource flat for the narrowed one.
   */
  readonly members: Owned<TeamspaceMembers, TeamspaceIds>;
  /**
   * TeamspaceProjects with this row's ids already supplied.
   *
   * `fields` is accepted here and does **not** narrow the return type: TypeScript erases a
   * method's type parameter when it infers through `Owned`'s conditional, so a navigated
   * call answers the full row. Call the resource flat for the narrowed one.
   */
  readonly projects: Owned<TeamspaceProjects, TeamspaceIds>;
}

/** A fetched teamspace row that is also the place its children live. */
export type LoadedTeamspaceRow<TRow> = Loaded<TRow, TeamspaceNavigation>;

export type LoadedTeamspace = LoadedTeamspaceRow<Teamspace>;
