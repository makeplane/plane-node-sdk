import { WorkItemPriority } from "./WorkItem";

/** A request raised by a customer, nested under it. Every field except `id` is optional. */
export interface CustomerRequest {
  id: string;
  customer_id?: string;
  name?: string;
  description?: unknown;
  /** Only present when `fields` names it explicitly — deferred on list. */
  description_html?: string | null;
  link?: string | null;
  archived_at?: string | null;
  created_at?: string;
  created_by_id?: string | null;
  priority?: WorkItemPriority;
  status?: "open" | "closed";
  updated_at?: string;
  updated_by_id?: string | null;
  work_item_ids?: string[];
}

/** POST body. `name` is required; `work_item_ids` links existing work items at creation, write-only. */
export interface CreateCustomerRequest {
  name: string;
  description?: unknown;
  description_html?: string | null;
  link?: string | null;
  /** The priority of the request. A new request has `none` if you leave it out. */
  priority?: WorkItemPriority;
  /** The status of the request. A new request is `open` if you leave it out. */
  status?: "open" | "closed";
  work_item_ids?: string[];
}

/**
 * PATCH body — every field optional. `work_item_ids` replaces the request's list, and `[]` empties it; leave it out to
 * keep the list. Links to work items that are archived, or that you can't see, always stay. To add or
 * remove a few, use `customers.requests.workItems`.
 */
export type UpdateCustomerRequest = Partial<CreateCustomerRequest>;
