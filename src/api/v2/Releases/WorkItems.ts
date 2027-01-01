import { Page } from "../../../models/v2/common";
import { WorkItem } from "../../../models/v2/WorkItem";
import { EXPAND, FIELDS } from "../generated/constants";
import { AnyOperationId, V2Resource } from "../kernel/resource";

export type ReleaseWorkItemField = (typeof FIELDS)["releases_work_items_list"][number];
export type ReleaseWorkItemExpand = (typeof EXPAND)["releases_work_items_list"][number];

export interface ListReleaseWorkItemsParams {
  fields?: readonly ReleaseWorkItemField[];
  expand?: readonly ReleaseWorkItemExpand[];
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/**
 * Work items in a release, reached flat as `v2.workspaces.releases.workItems.list(slug, release)`, or from a
 * fetched release as `release.workItems.list()`. `add`/`remove` take 1..100 ids per call and resolve to the
 * ids actually changed.
 */
export class ReleaseWorkItems extends V2Resource<WorkItem, never, never> {
  protected path = "/workspaces/{slug}/releases/{release_id}/work-items/";
  protected operations: Record<string, AnyOperationId> = {
    list: "releases_work_items_list",
    // One operation, two verbs — see `CycleWorkItems.operations`.
    add: "releases_work_items",
    remove: "releases_work_items",
  };

  /**
   * One page of the work items in the release; archived ones and ones you can't see are left out.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<ReleaseWorkItemField, "all"> & keyof WorkItem>(
    slug: string,
    release: string,
    params: ListReleaseWorkItemsParams & { fields: readonly F[] }
  ): Promise<Page<Pick<WorkItem, F | "id">>>;
  /** One page of the work items in the release; archived ones and ones you can't see are left out. */
  list(slug: string, release: string, params?: ListReleaseWorkItemsParams): Promise<Page<WorkItem>>;
  list(slug: string, release: string, params?: ListReleaseWorkItemsParams): Promise<Page<WorkItem>> {
    return this.doList({ slug, release_id: release }, params as Record<string, unknown>);
  }

  /** Every work item in the release, following pages automatically. */
  iterate<F extends Exclude<ReleaseWorkItemField, "all"> & keyof WorkItem>(
    slug: string,
    release: string,
    params: Omit<ListReleaseWorkItemsParams, "offset" | "count"> & { fields: readonly F[] }
  ): AsyncGenerator<Pick<WorkItem, F | "id">>;
  /** Every work item in the release, following pages automatically. */
  iterate(
    slug: string,
    release: string,
    params?: Omit<ListReleaseWorkItemsParams, "offset" | "count">
  ): AsyncGenerator<WorkItem>;
  iterate(
    slug: string,
    release: string,
    params?: Omit<ListReleaseWorkItemsParams, "offset" | "count">
  ): AsyncGenerator<WorkItem> {
    return this.doIterate({ slug, release_id: release }, params as Record<string, unknown>);
  }

  /** Add work items to the release; resolves to their ids, the ones that were already on it included. */
  add(slug: string, release: string, workItemIds: readonly string[]): Promise<string[]> {
    return this.doBridge("add", workItemIds, { slug, release_id: release });
  }

  /** Remove work items from the release; ids not in it are skipped. */
  remove(slug: string, release: string, workItemIds: readonly string[]): Promise<string[]> {
    return this.doBridge("remove", workItemIds, { slug, release_id: release });
  }
}
