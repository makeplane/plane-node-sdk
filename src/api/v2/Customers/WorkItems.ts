import { Page } from "../../../models/v2/common";
import { WorkItem } from "../../../models/v2/WorkItem";
import { EXPAND, FIELDS } from "../generated/constants";
import { AnyOperationId, V2Resource } from "../kernel/resource";

export type CustomerWorkItemField = (typeof FIELDS)["customers_work_items_list"][number];
export type CustomerWorkItemExpand = (typeof EXPAND)["customers_work_items_list"][number];

export interface ListCustomerWorkItemsParams {
  fields?: readonly CustomerWorkItemField[];
  expand?: readonly CustomerWorkItemExpand[];
  /** Only the work items linked through this customer request. */
  customer_request_id?: string;
  /** Match on the work item's name or identifier. */
  work_item_search?: string;
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/**
 * Work items linked to a customer, reached flat as `v2.workspaces.customers.workItems.list(slug, customer)`,
 * or from a fetched customer as `customer.workItems.list()`. `add`/`remove` take 1..100 ids per call;
 * invalid/archived ids are silently skipped.
 */
export class CustomerWorkItems extends V2Resource<WorkItem, never, never> {
  protected path = "/workspaces/{slug}/customers/{customer_id}/work-items/";
  protected operations: Record<string, AnyOperationId> = {
    list: "customers_work_items_list",
    // One operation, two verbs — see `CycleWorkItems.operations`.
    add: "customers_work_items",
    remove: "customers_work_items",
  };

  /**
   * One page of the work items linked to the customer, directly or through a request. Archived ones are left out.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<CustomerWorkItemField, "all"> & keyof WorkItem>(
    slug: string,
    customer: string,
    params: ListCustomerWorkItemsParams & { fields: readonly F[] }
  ): Promise<Page<Pick<WorkItem, F | "id">>>;
  /** One page of the work items linked to the customer, directly or through a request. Archived ones are left out. */
  list(slug: string, customer: string, params?: ListCustomerWorkItemsParams): Promise<Page<WorkItem>>;
  list(slug: string, customer: string, params?: ListCustomerWorkItemsParams): Promise<Page<WorkItem>> {
    return this.doList({ slug, customer_id: customer }, params as Record<string, unknown>);
  }

  /** Every work item linked to the customer, following pages automatically. */
  iterate<F extends Exclude<CustomerWorkItemField, "all"> & keyof WorkItem>(
    slug: string,
    customer: string,
    params: Omit<ListCustomerWorkItemsParams, "offset" | "count"> & { fields: readonly F[] }
  ): AsyncGenerator<Pick<WorkItem, F | "id">>;
  /** Every work item linked to the customer, following pages automatically. */
  iterate(
    slug: string,
    customer: string,
    params?: Omit<ListCustomerWorkItemsParams, "offset" | "count">
  ): AsyncGenerator<WorkItem>;
  iterate(
    slug: string,
    customer: string,
    params?: Omit<ListCustomerWorkItemsParams, "offset" | "count">
  ): AsyncGenerator<WorkItem> {
    return this.doIterate({ slug, customer_id: customer }, params as Record<string, unknown>);
  }

  /** Link work items to the customer; resolves to the ids actually linked. */
  add(slug: string, customer: string, workItemIds: readonly string[]): Promise<string[]> {
    return this.doBridge("add", workItemIds, { slug, customer_id: customer });
  }

  /** Unlink work items from the customer; resolves to the ids actually unlinked. */
  remove(slug: string, customer: string, workItemIds: readonly string[]): Promise<string[]> {
    return this.doBridge("remove", workItemIds, { slug, customer_id: customer });
  }
}
