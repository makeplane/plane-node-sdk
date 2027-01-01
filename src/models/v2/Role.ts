import { PermissionSchemeLite } from "./Expanded";

/** The golden's `NamespaceEnum` — which level this role's permissions apply at. */
export type RoleNamespace = "instance" | "workspace" | "project";

/** The golden's `RoleStatusEnum`. */
export type RoleStatus = "active" | "inactive";

/** A permission role (system-seeded or workspace-defined). Read-only — no create/update/delete. */
export interface Role {
  id: string;
  name?: string;
  slug?: string;
  description?: string;
  level?: number;
  namespace?: RoleNamespace;
  status?: RoleStatus;
  is_system?: boolean;
  based_on_id?: string | null;
  created_at?: string;
  permission_scheme_ids?: string[];
  /** You get these only if you send `expand=permission_schemes`. */
  permission_schemes?: PermissionSchemeLite[];
  /** Everything the role allows. */
  permissions?: string[];
  sort_order?: number;
  updated_at?: string;
}
