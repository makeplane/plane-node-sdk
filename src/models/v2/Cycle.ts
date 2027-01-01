import { UserLite } from "./Expanded";
import { TimezoneEnum } from "../common";

/** A project cycle (sprint). A work item belongs to at most one cycle at a time. */
export interface Cycle {
  id: string;
  name?: string;
  description?: string;
  /** Must not be later than `end_date`. */
  start_date?: string | null;
  end_date?: string | null;
  timezone?: TimezoneEnum;
  sort_order?: number;
  owned_by_id?: string | null;
  /** Free-form icon/emoji payload; the golden gives it no fixed shape. */
  logo_props?: unknown;
  external_id?: string | null;
  external_source?: string | null;
  created_at?: string;
  created_by_id?: string | null;
  archived_at?: string | null;
  backlog_issues?: number;
  cancelled_issues?: number;
  completed_estimates?: number | null;
  completed_issues?: number;
  deleted_by_id?: string | null;
  /** You get this only if you send `expand=owned_by`. */
  owned_by?: UserLite | null;
  progress_snapshot?: unknown;
  project_id?: string;
  started_estimates?: number | null;
  started_issues?: number;
  total_estimates?: number | null;
  total_issues?: number;
  unstarted_issues?: number;
  updated_at?: string;
  updated_by_id?: string | null;
  version?: number;
  view_props?: unknown;
  workspace_id?: string;
}

/** POST body. `name` is required by the API; `owned_by_id` is server-assigned and not writable. */
export interface CreateCycle {
  name: string;
  description?: string;
  /** Must not be later than `end_date`. */
  start_date?: string | null;
  end_date?: string | null;
  timezone?: TimezoneEnum;
  sort_order?: number;
  logo_props?: unknown;
  external_id?: string | null;
  external_source?: string | null;
  /** The owner, who must be an active member of the project. If you leave it out of a new cycle, you are the owner. On an update, leave it out to keep the current owner. */
  owned_by_id?: string;
}

/** PATCH body — every field optional. v2 has no PUT. */
export type UpdateCycle = Partial<CreateCycle>;

/** Body of `Cycles.archive`. */
export interface CycleArchiveRequest {
  /** End a cycle that is still running, then archive it. */
  complete_running?: boolean;
}
