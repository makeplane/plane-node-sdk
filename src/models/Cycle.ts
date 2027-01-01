import { BaseModel, TimezoneEnum } from "./common";

export interface TransferCycleWorkItemRequest {
  new_cycle_id: string; // ID of the target cycle to transfer issues to
}

export interface CycleWorkItem {
  id?: string;
  sub_issues_count?: number;
  created_at?: string;
  updated_at?: string;
  deleted_at: string;
  created_by?: string;
  updated_by?: string;
  project?: string;
  workspace?: string;
  issue: string;
  cycle?: string;
}

export interface Cycle extends BaseModel {
  name: string;
  description?: string;
  // YYYY-MM-DD format
  start_date?: string;
  // YYYY-MM-DD format
  end_date?: string;
  view_props?: any;
  sort_order?: number;
  progress_snapshot?: any;
  archived_at?: string;
  logo_props?: any;
  timezone?: TimezoneEnum;
  version?: number;
  project: string;
  workspace: string;
  owned_by: string;
  total_issues?: number;
  cancelled_issues?: number;
  completed_issues?: number;
  started_issues?: number;
  unstarted_issues?: number;
  backlog_issues?: number;
  /** The estimate sums come only with archived cycles. */
  total_estimates?: number;
  completed_estimates?: number;
  started_estimates?: number;
}

export interface CreateCycleRequest {
  name: string;
  description?: string;
  // YYYY-MM-DD format
  start_date?: string;
  // YYYY-MM-DD format
  end_date?: string;
  owned_by: string;
  external_source?: string;
  external_id?: string;
  timezone?: TimezoneEnum;
  project_id: string;
}

export interface UpdateCycleRequest {
  name?: string;
  description?: string;
  start_date?: string;
  end_date?: string;
  owned_by?: string;
  external_source?: string;
  external_id?: string;
  timezone?: TimezoneEnum;
}

export interface AddWorkItemsToCycleRequest {
  issues: string[]; // List of issue IDs to add to the cycle
}

export interface RemoveCycleIssuesRequestRequest {
  issues: string[]; // List of issue IDs to remove from the cycle
}

export interface TransferCycleIssueRequestRequest {
  new_cycle_id: string; // ID of the target cycle to transfer issues to
}

/**
 * Lite cycle shape returned by the read-only cycles-lite list endpoint.
 */
export interface CycleLite {
  id: string;
  name: string;
  description?: string;
  start_date?: string;
  end_date?: string;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string;
  [key: string]: unknown;
}

/**
 * Query params for the full cycles list.
 */
export interface CycleListParams {
  /** `current` is a call of its own: the API answers it with a bare array, not a page. */
  status?: "upcoming" | "completed" | "draft" | "incomplete";
  per_page?: number;
  cursor?: string;
  /** Comma-separated field list to return */
  fields?: string;
  /** Comma-separated relations to expand */
  expand?: string;
}

/** Query params for the cycles running now. */
export interface CurrentCycleListParams extends Pick<CycleListParams, "fields" | "expand"> {
  status: "current";
}

/**
 * Query params for the paginated cycles-lite endpoint.
 */
export interface ListCyclesLiteParams {
  /** Filter by cycle status: current | upcoming | completed | draft */
  status?: string;
  order_by?: string;
  per_page?: number;
  cursor?: string;
  [key: string]: unknown;
}
