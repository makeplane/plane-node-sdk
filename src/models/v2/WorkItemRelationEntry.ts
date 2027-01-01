/** Which way a relation goes, as seen from the work item it was read from. */
export type WorkItemRelationDirection = "outward" | "inward";

/** One relation of a work item that uses a workspace relation definition. Every field is always present. */
export interface WorkItemRelationEntry {
  id: string;
  created_at: string;
  created_by_id: string | null;
  direction: WorkItemRelationDirection;
  /** The definition's label for this direction, such as `blocks` or `is blocked by`. */
  direction_label: string;
  related_work_item_id: string;
  relation_definition_id: string;
}

/** POST body: relate the work item to 1..100 others through one definition. */
export interface CreateWorkItemRelationEntries {
  direction: WorkItemRelationDirection;
  relation_definition_id: string;
  work_item_ids: string[];
}
