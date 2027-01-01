import type { CustomerRequest } from "../../../models/v2/CustomerRequest";
import type { CustomerRequestWorkItems } from "../Customers/RequestWorkItems";
import type { Loaded, Owned } from "../kernel/loaded";

/** The path ids a child of a customer request row needs, in URL order. */
export type CustomerRequestIds = [slug: string, customer: string, request: string];

/** The parameter names behind {@link CustomerRequestIds}, in the same order. */
export const CUSTOMER_REQUEST_ID_NAMES = ["slug", "customer", "request"] as const;

/** Everything a fetched customer request can reach: its linked work items. */
export interface CustomerRequestNavigation {
  /**
   * CustomerRequestWorkItems with this row's ids already supplied.
   *
   * `fields` is accepted here and does **not** narrow the return type: TypeScript erases a
   * method's type parameter when it infers through `Owned`'s conditional, so a navigated
   * call answers the full row. Call the resource flat for the narrowed one.
   */
  readonly workItems: Owned<CustomerRequestWorkItems, CustomerRequestIds>;
}

/** A fetched customer request row that is also the place its children live. */
export type LoadedCustomerRequestRow<TRow> = Loaded<TRow, CustomerRequestNavigation>;

export type LoadedCustomerRequest = LoadedCustomerRequestRow<CustomerRequest>;
