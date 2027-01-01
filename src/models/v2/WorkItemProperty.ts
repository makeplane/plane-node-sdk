import { WorkItemPropertyContext } from "./WorkItemPropertyContext";
import { WorkItemPropertyOptionLite, WorkItemPropertyOptionSeed } from "./WorkItemPropertyOption";

export type WorkItemPropertyType =
  | "TEXT"
  | "DATETIME"
  | "DECIMAL"
  | "BOOLEAN"
  | "OPTION"
  | "RELATION"
  | "URL"
  | "EMAIL"
  | "FILE"
  | "FORMULA"
  | "RATING"
  | "SLIDER"
  | "CASCADING"
  | "EXTERNAL_DROPDOWN";

export type WorkItemPropertyRelationType = "ISSUE" | "USER" | "RELEASE" | "RICH_TEXT";

/** A custom work item property definition — project- or workspace-scoped, same shape either way. */
export interface WorkItemProperty {
  id: string;
  association_type_id?: string;
  created_at?: string;
  default_value?: string[];
  description?: string | null;
  display_name?: string;
  external_id?: string | null;
  external_source?: string | null;
  is_active?: boolean;
  is_multi?: boolean;
  is_required?: boolean;
  issue_type_id?: string | null;
  /** Untyped in the golden (no fixed shape declared for the icon/emoji payload). */
  logo_props?: unknown;
  name?: string;
  /** Inlined for OPTION-typed properties; empty/absent otherwise. */
  options?: WorkItemPropertyOptionLite[];
  project_id?: string | null;
  property_type?: WorkItemPropertyType;
  relation_type?: WorkItemPropertyRelationType | null;
  settings?: unknown;
  updated_at?: string;
  updated_by_id?: string | null;
  validation_rules?: unknown;
  workspace_id?: string;
}

/**
 * A property as the project and work item type routes answer it. A workspace property has its contexts under
 * `$loaded.expanded.contexts`, since `contexts` is a navigation property there.
 */
export interface WorkItemPropertyWithContexts extends WorkItemProperty {
  /** With `expand: ["contexts"]`. */
  contexts?: WorkItemPropertyContext[];
}

/** POST body. `display_name`/`property_type` required. `options` (write-only) adds OPTION values. */
export interface CreateWorkItemProperty {
  display_name: string;
  property_type: WorkItemPropertyType;
  default_value?: string[];
  description?: string | null;
  external_id?: string | null;
  external_source?: string | null;
  is_active?: boolean;
  is_multi?: boolean;
  is_required?: boolean;
  options?: WorkItemPropertyOptionSeed[];
  relation_type?: WorkItemPropertyRelationType | null;
  settings?: unknown;
  validation_rules?: unknown;
  /** Attach the new property to this work item type. Used on create only. */
  work_item_type_id?: string;
}

/** PATCH body — every field optional. v2 has no PUT. */
export type UpdateWorkItemProperty = Partial<Omit<CreateWorkItemProperty, "work_item_type_id">>;
