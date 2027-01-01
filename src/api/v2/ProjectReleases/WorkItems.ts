import { Page } from "../../../models/v2/common";
import { WorkItem } from "../../../models/v2/WorkItem";
import { EXPAND, FIELDS } from "../generated/constants";
import { AnyOperationId, V2Resource } from "../kernel/resource";

export type ProjectReleaseWorkItemField = (typeof FIELDS)["project_releases_work_items_list"][number];
export type ProjectReleaseWorkItemExpand = (typeof EXPAND)["project_releases_work_items_list"][number];

export interface ListProjectReleaseWorkItemsParams {
  fields?: readonly ProjectReleaseWorkItemField[];
  expand?: readonly ProjectReleaseWorkItemExpand[];
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/**
 * Work items in a project's release, reached as
 * `v2.workspaces.projects.releases.workItems.list(slug, project, release)`. `add`/`remove` take 1..100 ids
 * per call and resolve to the ids actually changed.
 */
export class ProjectReleaseWorkItems extends V2Resource<WorkItem, never, never> {
  protected path = "/workspaces/{slug}/projects/{project_id}/releases/{release_id}/work-items/";
  protected operations: Record<string, AnyOperationId> = {
    list: "project_releases_work_items_list",
    // One operation, two verbs — see `CycleWorkItems.operations`.
    add: "project_releases_work_items",
    remove: "project_releases_work_items",
  };

  /**
   * One page of the work items in the release; archived ones and ones you can't see are left out.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<ProjectReleaseWorkItemField, "all"> & keyof WorkItem>(
    slug: string,
    project: string,
    release: string,
    params: ListProjectReleaseWorkItemsParams & { fields: readonly F[] }
  ): Promise<Page<Pick<WorkItem, F | "id">>>;
  /** One page of the work items in the release; archived ones and ones you can't see are left out. */
  list(
    slug: string,
    project: string,
    release: string,
    params?: ListProjectReleaseWorkItemsParams
  ): Promise<Page<WorkItem>>;
  list(
    slug: string,
    project: string,
    release: string,
    params?: ListProjectReleaseWorkItemsParams
  ): Promise<Page<WorkItem>> {
    return this.doList({ slug, project_id: project, release_id: release }, params as Record<string, unknown>);
  }

  /** Every work item in the release, following pages automatically. */
  iterate<F extends Exclude<ProjectReleaseWorkItemField, "all"> & keyof WorkItem>(
    slug: string,
    project: string,
    release: string,
    params: Omit<ListProjectReleaseWorkItemsParams, "offset" | "count"> & { fields: readonly F[] }
  ): AsyncGenerator<Pick<WorkItem, F | "id">>;
  /** Every work item in the release, following pages automatically. */
  iterate(
    slug: string,
    project: string,
    release: string,
    params?: Omit<ListProjectReleaseWorkItemsParams, "offset" | "count">
  ): AsyncGenerator<WorkItem>;
  iterate(
    slug: string,
    project: string,
    release: string,
    params?: Omit<ListProjectReleaseWorkItemsParams, "offset" | "count">
  ): AsyncGenerator<WorkItem> {
    return this.doIterate({ slug, project_id: project, release_id: release }, params as Record<string, unknown>);
  }

  /** Add work items to the release; resolves to their ids, the ones that were already on it included. */
  add(slug: string, project: string, release: string, workItemIds: readonly string[]): Promise<string[]> {
    return this.doBridge("add", workItemIds, { slug, project_id: project, release_id: release });
  }

  /** Remove work items from the release; ids not in it are skipped. */
  remove(slug: string, project: string, release: string, workItemIds: readonly string[]): Promise<string[]> {
    return this.doBridge("remove", workItemIds, { slug, project_id: project, release_id: release });
  }
}
