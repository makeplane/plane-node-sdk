import type { CustomerProperty } from "../../../models/v2/CustomerProperty";
import type { CustomerPropertyOptions } from "../CustomerProperties/Options";
import type { Loaded, Owned } from "../kernel/loaded";

/** The path ids a child of a customer property row needs, in URL order. Customer properties are workspace-scoped. */
export type CustomerPropertyIds = [slug: string, property: string];

/** The parameter names behind {@link CustomerPropertyIds}, in the same order. */
export const CUSTOMER_PROPERTY_ID_NAMES = ["slug", "property"] as const;

/**
 * Everything a fetched customer property can reach.
 *
 * **Not named `options`.** `options` is a real field on a customer property row — the
 * inlined option rows of an `OPTION` property — so a navigation property of that name would
 * define over it. The child resource is reached as `property.propertyOptions`, the same
 * spelling the work item property classes use, and flat as
 * `v2.workspaces.customerProperties.options`.
 */
export interface CustomerPropertyNavigation {
  /**
   * CustomerPropertyOptions with this row's ids already supplied.
   *
   * `fields` is accepted here and does **not** narrow the return type: TypeScript erases a
   * method's type parameter when it infers through `Owned`'s conditional, so a navigated
   * call answers the full row. Call the resource flat for the narrowed one.
   */
  readonly propertyOptions: Owned<CustomerPropertyOptions, CustomerPropertyIds>;
}

/** A fetched customer property row that is also the place its options live. */
export type LoadedCustomerPropertyRow<TRow> = Loaded<TRow, CustomerPropertyNavigation>;

export type LoadedCustomerProperty = LoadedCustomerPropertyRow<CustomerProperty>;
