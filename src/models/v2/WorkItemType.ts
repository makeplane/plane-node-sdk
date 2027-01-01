/** Which workflows a type may use across projects, with `expand: ["governance"]`. */
export interface WorkItemTypeGovernance {
  /** Ids of the workflows a project may pick. */
  allowlist: string[];
  mode: string;
  picks: Record<string, unknown>[];
  pins: Record<string, unknown>[];
  required_workflow_id: string | null;
}

/** How a workspace type reaches projects: not on its own, into new projects, or into every project. */
export type WorkItemTypeRollout = "none" | "seed" | "mandatory";

/** A work item type — project- or workspace-scoped. v2 only reads them plus a small writable surface (rename/describe/enable). */
export interface WorkItemType {
  id: string;
  name?: string;
  description?: string;
  is_active?: boolean;
  /** Managed via {@link WorkItemTypes.markDefault}/`markDefaultWorkspace`, not this resource's write body. */
  is_default?: boolean;
  /** Epic types are system-managed; never settable through this resource. */
  is_epic?: boolean;
  level?: number;
  /** Untyped in the golden (no fixed shape declared for the icon/emoji payload). */
  logo_props?: unknown;
  created_at?: string;
  external_id?: string | null;
  external_source?: string | null;
  /** You get this only if you send `expand=governance`. A create or update never returns it. */
  governance?: WorkItemTypeGovernance;
  governance_mode?: "any" | "constrained" | "required";
  /** Whether the type is turned on in this project. People can use it if `is_active` is `true` too. */
  is_active_in_project?: boolean;
  is_default_in_project?: boolean;
  /** The projects that have this type. */
  project_ids?: string[];
  rollout?: WorkItemTypeRollout;
  updated_at?: string;
  updated_by_id?: string | null;
}

/** POST body. `name` required; `logo_props`/`is_default`/`is_epic`/`level` are not writable here. */
export interface CreateWorkItemType {
  name: string;
  description?: string;
  is_active?: boolean;
  external_id?: string | null;
  external_source?: string | null;
}

/** PATCH body — every field optional. v2 has no PUT. */
export type UpdateWorkItemType = Partial<CreateWorkItemType>;

/** PATCH body of a workspace-scoped type, which alone can change how the type reaches projects. */
export interface UpdateWorkspaceWorkItemType extends UpdateWorkItemType {
  /** `"mandatory"` turns the type on in every project. */
  rollout?: WorkItemTypeRollout;
}

/** Documents the `schema` action's response — writable standard fields plus custom properties, `unknown` shapes. */
export interface WorkItemTypeSchema {
  type_id: string | null;
  type_name: string | null;
  type_description: string | null;
  type_logo_props: unknown;
  fields: unknown;
  custom_fields: unknown;
}
