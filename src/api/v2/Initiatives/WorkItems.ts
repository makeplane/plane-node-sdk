import { Page } from "../../../models/v2/common";
import { WorkItem } from "../../../models/v2/WorkItem";
import { EXPAND, FIELDS } from "../generated/constants";
import { AnyOperationId, V2Resource } from "../kernel/resource";

export type InitiativeWorkItemField = (typeof FIELDS)["initiatives_work_items_list"][number];
export type InitiativeWorkItemExpand = (typeof EXPAND)["initiatives_work_items_list"][number];

export interface ListInitiativeWorkItemsParams {
  fields?: readonly InitiativeWorkItemField[];
  expand?: readonly InitiativeWorkItemExpand[];
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/**
 * Work items (any type, epics included) on an initiative, reached flat as
 * `v2.workspaces.initiatives.workItems.list(slug, initiative)`, or from a fetched initiative as
 * `initiative.workItems.list()`; replaces v1 `/epics/`. `add`/`remove` skip invalid/out-of-workspace ids.
 */
export class InitiativeWorkItems extends V2Resource<WorkItem, never, never> {
  protected path = "/workspaces/{slug}/initiatives/{initiative_id}/work-items/";
  protected operations: Record<string, AnyOperationId> = {
    list: "initiatives_work_items_list",
    // One operation, two verbs — see `CycleWorkItems.operations`.
    add: "initiatives_work_items",
    remove: "initiatives_work_items",
  };

  /**
   * One page of the work items in the initiative; drafts, archived ones and ones you can't see are left out.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<InitiativeWorkItemField, "all"> & keyof WorkItem>(
    slug: string,
    initiative: string,
    params: ListInitiativeWorkItemsParams & { fields: readonly F[] }
  ): Promise<Page<Pick<WorkItem, F | "id">>>;
  /** One page of the work items in the initiative; drafts, archived ones and ones you can't see are left out. */
  list(slug: string, initiative: string, params?: ListInitiativeWorkItemsParams): Promise<Page<WorkItem>>;
  list(slug: string, initiative: string, params?: ListInitiativeWorkItemsParams): Promise<Page<WorkItem>> {
    return this.doList({ slug, initiative_id: initiative }, params as Record<string, unknown>);
  }

  /** Every work item in the initiative, following pages automatically. */
  iterate<F extends Exclude<InitiativeWorkItemField, "all"> & keyof WorkItem>(
    slug: string,
    initiative: string,
    params: Omit<ListInitiativeWorkItemsParams, "offset" | "count"> & { fields: readonly F[] }
  ): AsyncGenerator<Pick<WorkItem, F | "id">>;
  /** Every work item in the initiative, following pages automatically. */
  iterate(
    slug: string,
    initiative: string,
    params?: Omit<ListInitiativeWorkItemsParams, "offset" | "count">
  ): AsyncGenerator<WorkItem>;
  iterate(
    slug: string,
    initiative: string,
    params?: Omit<ListInitiativeWorkItemsParams, "offset" | "count">
  ): AsyncGenerator<WorkItem> {
    return this.doIterate({ slug, initiative_id: initiative }, params as Record<string, unknown>);
  }

  /** Add work items to the initiative (1..100 ids); resolves to their ids, the ones that were already on it included. */
  add(slug: string, initiative: string, workItemIds: readonly string[]): Promise<string[]> {
    return this.doBridge("add", workItemIds, { slug, initiative_id: initiative });
  }

  /** Remove work items from the initiative (1..100 ids); resolves to the ids actually removed. */
  remove(slug: string, initiative: string, workItemIds: readonly string[]): Promise<string[]> {
    return this.doBridge("remove", workItemIds, { slug, initiative_id: initiative });
  }
}
