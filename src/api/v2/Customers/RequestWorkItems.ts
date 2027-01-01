import { AnyOperationId, V2Resource } from "../kernel/resource";

/**
 * Work items linked to a customer's request, reached flat as
 * `v2.workspaces.customers.requests.workItems.add(slug, customer, request, ids)`, or from a fetched
 * request as `request.workItems.add(ids)`. To read them, use `customers.workItems.list` with
 * `customer_request_id`.
 */
export class CustomerRequestWorkItems extends V2Resource<never, never, never> {
  protected path = "/workspaces/{slug}/customers/{customer_id}/requests/{request_id}/work-items/";
  protected operations: Record<string, AnyOperationId> = {
    // One operation, two verbs — see `CycleWorkItems.operations`.
    add: "customer_requests_work_items_manage",
    remove: "customer_requests_work_items_manage",
  };

  /** Link work items to the request (1..100 ids); archived or unknown ones are skipped. Resolves to the ids actually linked. */
  add(slug: string, customer: string, request: string, workItemIds: readonly string[]): Promise<string[]> {
    return this.doBridge("add", workItemIds, { slug, customer_id: customer, request_id: request });
  }

  /** Unlink work items from the request (1..100 ids); resolves to the ids actually unlinked. */
  remove(slug: string, customer: string, request: string, workItemIds: readonly string[]): Promise<string[]> {
    return this.doBridge("remove", workItemIds, { slug, customer_id: customer, request_id: request });
  }
}
