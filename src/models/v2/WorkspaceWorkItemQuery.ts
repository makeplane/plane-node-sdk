import { WorkItem } from "./WorkItem";

/** POST body for `WorkspaceWorkItems.search`. Every field is optional and they narrow together. */
export interface WorkItemSearchRequest {
  /** Matches the name and the identifier (`ENG-12`). */
  query?: string;
  filters?: Record<string, unknown>;
  /** A PQL (Plane Query Language) expression. */
  pql?: string;
  project_id?: string;
  /** 1..100; defaults to 10. */
  limit?: number;
}

/** Answer of `WorkspaceWorkItems.search`. Not a page: there is no cursor to follow when `has_more` is true. */
export interface WorkItemSearchResponse<TRow = WorkItem> {
  results: TRow[];
  has_more: boolean;
}

/** One group of a {@link WorkItemCount}, with its sub-groups when `sub_group_by` was sent. */
export interface WorkItemGroupCount {
  count: number;
  sub_grouped_counts?: Record<string, { count: number }>;
}

/** Answer of `WorkspaceWorkItems.count`. An item with several labels counts once per label, and once in the total. */
export interface WorkItemCount {
  total_count: number;
  grouped_by: string | null;
  sub_grouped_by: string | null;
  /** Keyed by the group's value: an id, a date, a priority. */
  grouped_counts: Record<string, WorkItemGroupCount>;
}
