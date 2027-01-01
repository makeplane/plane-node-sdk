import { LinkedPage } from "./Expanded";

/** The link between a work item and a page. `id` is the link's own id; the page is `page_id`. */
export interface WorkItemPage {
  id: string;
  created_at?: string;
  created_by_id?: string | null;
  /** With `expand: ["page"]`. */
  page?: LinkedPage | null;
  page_id?: string;
  project_id?: string;
  updated_at?: string;
  updated_by_id?: string | null;
  work_item_id?: string;
  workspace_id?: string;
}

/** POST body: the page to link. It has to exist already. */
export interface CreateWorkItemPage {
  page_id: string;
}
