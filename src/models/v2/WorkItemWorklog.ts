import { UserLite } from "./Expanded";

/** A logged-time entry on a work item. Every field except `id` is optional — see {@link WorkItem}. */
export interface WorkItemWorklog {
  id: string;
  created_at?: string;
  created_by_id?: string | null;
  description?: string;
  /** Minutes logged. */
  duration?: number;
  logged_at?: string | null;
  /** You get this only if you send `expand=logged_by`. */
  logged_by?: UserLite | null;
  logged_by_id?: string | null;
  project_id?: string;
  updated_at?: string;
  updated_by_id?: string | null;
  work_item_id?: string;
  workspace_id?: string;
}

/** POST body. `duration` is required by the API. */
export interface CreateWorkItemWorklog {
  duration: number;
  description?: string;
  /** The day the work was done, as `YYYY-MM-DD`. For a new worklog, the default is today, in the time zone of the person who logs the time. */
  logged_at?: string;
}

/** PATCH body — every field optional. */
export type UpdateWorkItemWorklog = Partial<CreateWorkItemWorklog>;
