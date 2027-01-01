import { WorkItemType } from "./WorkItemType";
import { BaseModel, PriorityEnum } from "./common";
import { EstimatePoint } from "./Estimate";
import { MilestoneLite } from "./Milestone";
import { Module } from "./Module";
import { Label } from "./Label";
import { Project } from "./Project";
import { State } from "./State";
import { User } from "./User";

/**
 * WorkItem model interfaces
 */
export interface WorkItemBase extends BaseModel {
  name: string;
  sequence_id: number;
  description_html?: string;
  project: string;
  labels?: string[];
  assignees?: string[];
  type?: string;
  type_id?: string | null;
  point?: number | null;
  estimate_point?: string;
  state?: string;
  parent?: string;
  workspace?: string;
  cycle_id?: string | null;
  milestone_id?: string | null;
  sub_work_items_progress?: Record<
    "total" | "backlog" | "unstarted" | "started" | "completed" | "cancelled",
    number
  > | null;
  is_draft?: boolean;
  archived_at?: string;
  completed_at?: string;
  sort_order?: number;
  target_date?: string;
  start_date?: string;
  priority?: PriorityEnum;
  description_stripped?: string;
  description_binary?: string;
}

// 1. Define expandable fields mapping (single source of truth)
type WorkItemExpandableFields = {
  type: WorkItemType;
  module: Module;
  labels: Label[];
  assignees: User[];
  state: State;
  project: Project;
  workspace: { id: string; name: string; slug: string };
  created_by: User;
  updated_by: User;
  // A work item without a parent or an estimate answers an object without an `id` here, not `null`.
  parent: Partial<Pick<WorkItemBase, "id" | "sequence_id">> & { project_id?: string };
  estimate_point: Partial<EstimatePoint>;
  /** Left out when milestones are off in the project. */
  milestone: MilestoneLite | null | undefined;
};

export type WorkItemExpandableFieldName = keyof WorkItemExpandableFields;

// Smart type that expands based on what's requested
// Fallback to WorkItemBase if Expanded is never or empty array
export type WorkItem<Expanded extends WorkItemExpandableFieldName = never> = [Expanded] extends [never]
  ? WorkItemBase
  : Omit<WorkItemBase, Expanded> & {
      [K in Expanded]: K extends keyof WorkItemExpandableFields ? WorkItemExpandableFields[K] : never;
    };

export interface CreateWorkItem {
  name: string;
  description_html?: string;
  state?: string;
  assignees?: string[];
  labels?: string[];
  parent?: string;
  point?: number;
  estimate_point?: string;
  type?: string;
  type_id?: string;
  module?: string;
  target_date?: string;
  start_date?: string;
  priority?: PriorityEnum;
  external_source?: string;
  external_id?: string;
}

/**
 * Plane patches partially: a field that is present is written, and a field left out is
 * left alone. On the nullable fields, `null` clears the value -- `undefined` or an
 * omitted key does not, since it never reaches the wire.
 */
export interface UpdateWorkItem {
  name?: string;
  description_html?: string;
  state?: string;
  assignees?: string[];
  labels?: string[];
  parent?: string | null;
  point?: number | null;
  estimate_point?: string | null;
  type?: string;
  type_id?: string | null;
  module?: string;
  target_date?: string | null;
  start_date?: string | null;
  priority?: PriorityEnum;
  external_source?: string | null;
  external_id?: string | null;
}

export interface ListWorkItemsParams {
  project?: string;
  state?: string;
  assignee?: string;
  limit?: number;
  offset?: number;
  /**
   * Plane Query Language expression — a string-based alternative to the
   * structured `filters` object. The two have equivalent expressive power.
   * Example: `priority = "urgent" AND assignee = currentUser()`.
   */
  pql?: string;
  /**
   * Structured filter expression. Supports nested `and`/`or`/`not` groups and
   * field operators like `__in`, `__gte`, `__range`, `__icontains`. The SDK
   * JSON-encodes this object into the `filters=` query parameter before sending.
   */
  filters?: Record<string, unknown>;
  order_by?: string;
  cursor?: string;
  per_page?: number;
  /** Comma-separated field list to return */
  fields?: string;
  /** Comma-separated relations to expand */
  expand?: string;
  [key: string]: unknown;
}

export interface WorkItemActivity {
  id: string;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string;
  verb?: string;
  field?: string;
  old_value?: string;
  new_value?: string;
  comment?: string;
  attachments?: string[];
  old_identifier?: string;
  new_identifier?: string;
  epoch?: number;
  project: string;
  workspace: string;
  issue?: string;
  issue_comment?: string;
  actor?: string;
}

export interface WorkItemSearch {
  issues: WorkItemSearchItem[];
}

export interface WorkItemSearchItem {
  id: string; // Issue ID
  name: string; // Issue name
  sequence_id: string; // Issue sequence ID
  project__identifier: string; // Project identifier
  project_id: string; // Project ID
  workspace__slug: string; // Workspace slug
}

/**
 * Filter condition for advanced search.
 * Either a leaf condition (e.g. { state_id: "..." }) or a group with "and"/"or" keys.
 */
export type AdvancedSearchFilter = {
  and?: AdvancedSearchFilter[];
  or?: AdvancedSearchFilter[];
  [key: string]: unknown;
};

/**
 * Request body for advanced work item search.
 */
export interface AdvancedSearchWorkItem {
  query?: string;
  filters?: AdvancedSearchFilter;
  /**
   * Plane Query Language expression. Alternative to `filters` with the same
   * expressive power. The backend accepts either or both.
   */
  pql?: string;
  limit?: number;
  /** Search only this project. */
  project_id?: string;
  /** Search every project. Leave `project_id` out: a server that searches with OpenSearch still filters by it. */
  workspace_search?: boolean;
}

/**
 * Result item from advanced work item search.
 */
export interface AdvancedSearchResult {
  id: string;
  name: string;
  sequence_id: number;
  project_identifier: string;
  project_id: string;
  workspace_id: string;
  type_id?: string | null;
  state_id?: string | null;
  priority?: string | null;
  target_date?: string | null;
  start_date?: string | null;
}

// ─── Workspace Work Item Count ───────────────────────────────────────────────

/**
 * Query params for workspace-wide work item count.
 */
export interface WorkItemCountParams {
  /** JSON-encoded filters object */
  filters?: string;
  /** PQL query string */
  pql?: string;
  group_by?: string;
  sub_group_by?: string;
  [key: string]: unknown;
}

export interface WorkItemCountEntry {
  count: number;
  sub_grouped_counts?: Record<string, { count: number }>;
}

/**
 * Response for GET /workspaces/{slug}/work-items/count.
 * grouped_counts keys are raw ORM field values ("None" for empty).
 */
export interface WorkItemCountResponse {
  grouped_by?: string | null;
  sub_grouped_by?: string | null;
  total_count: number;
  grouped_counts?: Record<string, WorkItemCountEntry>;
}

// ─── Work Item Dependencies ──────────────────────────────────────────────────

/**
 * Built-in dependency directions, from the perspective of the work item.
 */
export type DependencyType =
  | "blocking"
  | "blocked_by"
  | "start_before"
  | "start_after"
  | "finish_before"
  | "finish_after";

/**
 * Work item with an injected relation_type label.
 */
export interface WorkItemWithRelationType {
  id: string;
  name?: string;
  sequence_id?: number;
  project_id?: string;
  state_id?: string;
  priority?: string;
  type_id?: string;
  is_epic?: boolean;
  relation_type?: string;
  [key: string]: unknown;
}

/**
 * Response for GET .../work-items/{id}/dependencies/ grouped by direction.
 */
export interface WorkItemDependencyResponse {
  blocking: WorkItemWithRelationType[];
  blocked_by: WorkItemWithRelationType[];
  start_before: WorkItemWithRelationType[];
  start_after: WorkItemWithRelationType[];
  finish_before: WorkItemWithRelationType[];
  finish_after: WorkItemWithRelationType[];
}

/**
 * Request model for creating work item dependency relations.
 */
export interface CreateWorkItemDependencyRequest {
  /** Dependency direction from the perspective of this work item */
  relation_type: DependencyType;
  /** UUIDs of work items to create dependencies with (min 1) */
  work_item_ids: string[];
}

// ─── Work Item Custom Relations ──────────────────────────────────────────────

/**
 * Request model for creating a custom (definition-based) work item relation.
 */
export interface CreateWorkItemCustomRelationRequest {
  /** UUID of the workspace relation definition */
  relation_definition_id: string;
  /** The outward or inward label of the definition (controls directionality) */
  relation_definition_type: string;
  /** UUIDs of work items to create the relation with (min 1) */
  work_item_ids: string[];
}
