import { Page } from "../../../models/v2/common";
import {
  CreateWorkItemRelationEntries,
  WorkItemRelationDirection,
  WorkItemRelationEntry,
} from "../../../models/v2/WorkItemRelationEntry";
import { AnyOperationId, V2Resource } from "../kernel/resource";

export interface ListWorkItemRelationEntriesParams {
  direction?: WorkItemRelationDirection;
  related_work_item_id?: string;
  relation_definition_id?: string;
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/**
 * A work item's relations through the workspace's own relation definitions
 * (`v2.workspaces.workItemRelationDefinitions`), one row per related work item.
 *
 * Relations to work items the caller cannot see are left out, and so are relations whose definition
 * is turned off. The built-in kinds (`duplicate`, `blocked_by`, …) are `workItems.relations` and
 * `workItems.dependencies`.
 */
export class WorkItemRelationEntries extends V2Resource<WorkItemRelationEntry, never, never> {
  protected path = "/workspaces/{slug}/projects/{project_id}/work-items/{work_item_id}/relation-entries/";
  protected operations: Record<string, AnyOperationId> = {
    list: "work_item_relation_entries_list",
    retrieve: "work_item_relation_entries_retrieve",
    create: "work_item_relation_entries_create",
    delete: "work_item_relation_entries_destroy",
  };

  /** One page of the work item's relations. Use `iterate` to follow pages automatically. */
  list(
    slug: string,
    project: string,
    workItem: string,
    params?: ListWorkItemRelationEntriesParams
  ): Promise<Page<WorkItemRelationEntry>> {
    return this.doList({ slug, project_id: project, work_item_id: workItem }, params as Record<string, unknown>);
  }

  /** Every relation of the work item, following pages automatically. */
  iterate(
    slug: string,
    project: string,
    workItem: string,
    params?: Omit<ListWorkItemRelationEntriesParams, "offset" | "count">
  ): AsyncGenerator<WorkItemRelationEntry> {
    return this.doIterate({ slug, project_id: project, work_item_id: workItem }, params as Record<string, unknown>);
  }

  retrieve(slug: string, project: string, workItem: string, relation: string): Promise<WorkItemRelationEntry> {
    return this.doRetrieve({ slug, project_id: project, work_item_id: workItem, pk: relation });
  }

  /** Relate the work item to 1..100 others through one definition. Resolves to the new relations. */
  create(
    slug: string,
    project: string,
    workItem: string,
    data: CreateWorkItemRelationEntries
  ): Promise<WorkItemRelationEntry[]> {
    return this.doCustomAction<WorkItemRelationEntry[]>("create", {
      pathParams: { slug, project_id: project, work_item_id: workItem },
      data,
    });
  }

  delete(slug: string, project: string, workItem: string, relation: string): Promise<void> {
    return this.doDelete({ slug, project_id: project, work_item_id: workItem, pk: relation });
  }
}
