import { MemberUserLite } from "./Expanded";

/** Shared sparse membership shape for workspace- and project-scoped members. `role` is a slug from `role_ref`; `null` only for legacy rows. */
export interface ProjectMember {
  id: string;
  is_active?: boolean;
  /** You get this only if you send `expand=member`. */
  member?: MemberUserLite | null;
  member_id?: string;
  role?: string | null;
  role_id?: string | null;
}

/** Identical shape to {@link ProjectMember} — see that type's doc comment. */
export type WorkspaceMember = ProjectMember;

/** POST body for `project_members_create`. `member_id` is required on create (400 without it); `role` defaults to `"member"`. */
export interface CreateProjectMember {
  member_id: string;
  role?: string;
}

/** PATCH body. `member_id` is immutable on update, so it's omitted here rather than following `Partial<Write>`. */
export interface UpdateProjectMember {
  /** The role's slug. Send this or `role_id`, not both. */
  role?: string;
  /** The role's id. Use it for a custom role: its slug changes when it is renamed. */
  role_id?: string;
}

/** PATCH body for `workspace_members_partial_update`: the id of a workspace role (`v2.workspaces.roles`). The API refuses a role slug here. */
export interface UpdateWorkspaceMember {
  role_id: string;
}

/** Body for `POST workspaces/{slug}/members/remove/` (v1 parity). */
export interface WorkspaceMemberRemoveRequest {
  email: string;
  /** Defaults to `false`. */
  remove_seat?: boolean;
}
