import {
  CycleLite,
  EstimatePointLite,
  LabelLite,
  MilestoneLite,
  ModuleLite,
  ProjectLite,
  StateLite,
  UserLite,
  WorkItemLite,
  WorkItemTypeLite,
} from "./Expanded";

/** `none` | `low` | `medium` | `high` | `urgent` — the golden's `PriorityEnum`. */
export type WorkItemPriority = "none" | "low" | "medium" | "high" | "urgent";

/** One custom property value on a work item, present only on single-object responses. */
export interface WorkItemCustomFieldValue {
  /** Property definition id. */
  id: string;
  /** Human-readable value; a list when the property is multi-valued. */
  value: unknown;
  /** Rich object(s) for OPTION/RELATION properties; `null` otherwise. */
  value_detail: unknown;
  is_multi?: boolean;
  /** The stored rows behind `value`, with `include_custom_field_rows`. */
  rows?: WorkItemCustomFieldRow[];
  value_type?: string;
}

/** One stored value of a custom property. For options and related items, `value` is their id. */
export interface WorkItemCustomFieldRow {
  id: string;
  created_at?: string;
  external_id?: string | null;
  external_source?: string | null;
  updated_at?: string;
  value?: unknown;
}

/** A work item — golden's `issue_*` field names are upstream pass-through, never renamed. `?expand=` replaces `*_id` fields with objects. */
export interface WorkItem {
  id: string;
  /** Non-null only once the work item has been archived. */
  archived_at?: string | null;
  assignee_ids?: string[];
  /** You get these only if you send `expand=assignees`. */
  assignees?: UserLite[];
  completed_at?: string | null;
  created_at?: string;
  created_by_id?: string | null;
  /** Keyed by property name; properties with no value are omitted. */
  custom_fields?: Record<string, WorkItemCustomFieldValue> | null;
  /** You get this only if you send `expand=cycle`. */
  cycle?: CycleLite | null;
  /** The work item's single cycle, or null — a work item belongs to at most one. */
  cycle_id?: string | null;
  description_html?: string;
  /** You get this only if you send `expand=estimate_point`. */
  estimate_point?: EstimatePointLite | null;
  estimate_point_id?: string | null;
  external_id?: string | null;
  external_source?: string | null;
  /** The composite human key `PROJ-123` (project identifier + per-project sequence). */
  identifier?: string | null;
  is_draft?: boolean;
  label_ids?: string[];
  /** You get these only if you send `expand=labels`. */
  labels?: LabelLite[];
  /** You get this only if you send `expand=milestone`. */
  milestone?: MilestoneLite | null;
  /** The milestone. Not there if the plan does not include milestones. */
  milestone_id?: string | null;
  /** The ID of the link between the work item and its milestone. */
  milestone_membership_id?: string | null;
  /** Every module the work item belongs to — unlike cycles, a work item can be in many. */
  module_ids?: string[];
  /** You get these only if you send `expand=modules`. */
  modules?: ModuleLite[];
  name?: string;
  /** You get this only if you send `expand=parent`. */
  parent?: WorkItemLite | null;
  parent_id?: string | null;
  point?: number | null;
  priority?: WorkItemPriority;
  /** You get this only if you send `expand=project`. */
  project?: ProjectLite | null;
  project_id?: string;
  sequence_id?: number;
  sort_order?: number;
  start_date?: string | null;
  /** You get this only if you send `expand=state`. */
  state?: StateLite | null;
  state_id?: string | null;
  target_date?: string | null;
  /** You get this only if you send `expand=type`. */
  type?: WorkItemTypeLite | null;
  type_id?: string | null;
  updated_at?: string;
  updated_by_id?: string | null;
}

/** Create or update a work item. Six fields pair a human value with an id (`state`/`type`/`parent`/`estimate`/`assignees`/`labels`) — send one, never both. */
export interface CreateWorkItem {
  name: string;
  assignee_ids?: string[];
  /** Readable form of {@link CreateWorkItem.assignee_ids} — member emails. */
  assignees?: string[];
  /** Keyed by property id or name; `null` is accepted and changes nothing. */
  custom_fields?: Record<string, unknown> | null;
  cycle_id?: string | null;
  description_html?: string | null;
  /** Readable form of {@link CreateWorkItem.estimate_point_id}. */
  estimate?: string | null;
  estimate_point_id?: string | null;
  external_id?: string | null;
  external_source?: string | null;
  label_ids?: string[];
  /** Readable form of {@link CreateWorkItem.label_ids} — label names. */
  labels?: string[];
  module_ids?: string[];
  /** Readable form of {@link CreateWorkItem.parent_id} — the parent's identifier or id. */
  parent?: string | null;
  parent_id?: string | null;
  point?: number | null;
  priority?: WorkItemPriority;
  start_date?: string | null;
  /** Readable form of {@link CreateWorkItem.state_id} — the state's name. */
  state?: string | null;
  state_id?: string | null;
  /** Must not be earlier than `start_date`. */
  target_date?: string | null;
  /** Readable form of {@link CreateWorkItem.type_id} — the work item type's name. */
  type?: string | null;
  type_id?: string | null;
}

/** Ids to add and to remove (up to 100 each); the ones already there stay. */
export interface WorkItemRelationDelta {
  add?: string[];
  remove?: string[];
}

/** PATCH body — every field optional, including `name`. v2 has no PUT. */
export type UpdateWorkItem = Partial<CreateWorkItem> & {
  /** Assign and unassign people without sending the whole list. Not together with `assignee_ids`/`assignees`. */
  assignee_delta?: WorkItemRelationDelta;
  /** Add and take off labels without sending the whole list. Not together with `label_ids`/`labels`. */
  label_delta?: WorkItemRelationDelta;
};
