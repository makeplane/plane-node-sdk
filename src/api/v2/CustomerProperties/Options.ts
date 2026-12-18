import { Page } from "../../../models/v2/common";
import {
  CustomerPropertyOption,
  CreateCustomerPropertyOption,
  UpdateCustomerPropertyOption,
} from "../../../models/v2/CustomerPropertyOption";
import { ORDER_BY } from "../generated/constants";
import { AnyOperationId, V2Resource } from "../kernel/resource";

export type CustomerPropertyOptionOrderBy = (typeof ORDER_BY)["customer_property_options_list"][number];

/** These routes take no `fields` parameter, so there is no projection. */
export interface ListCustomerPropertyOptionsParams {
  name?: string;
  is_active?: boolean;
  is_default?: boolean;
  external_id?: string;
  external_source?: string;
  /** Matches `name` and `description`. */
  search?: string;
  order_by?: CustomerPropertyOptionOrderBy;
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/**
 * The options of an `OPTION`-type customer property. OAuth scope: `customers.properties`.
 *
 * Reached as `v2.workspaces.customerProperties.options.list(slug, property)`. Errors the
 * API answers with (each a `PlaneApiError`):
 *
 * - 400 — the property is not an `OPTION` property; a second default
 *   ("Only one option can be the default."); `is_active: false` on an option that is, or
 *   becomes, the default (sending `is_default: false` and `is_active: false` together is allowed).
 * - 402 — Customers is not available in the workspace.
 * - 409 — a duplicate option name in the property; on `delete`, values are stored for the option.
 */
export class CustomerPropertyOptions extends V2Resource<
  CustomerPropertyOption,
  CreateCustomerPropertyOption,
  UpdateCustomerPropertyOption
> {
  protected path = "/workspaces/{slug}/customer-properties/{property_id}/options/";
  protected operations: Record<string, AnyOperationId> = {
    list: "customer_property_options_list",
    retrieve: "customer_property_options_retrieve",
    create: "customer_property_options_create",
    update: "customer_property_options_partial_update",
    delete: "customer_property_options_destroy",
  };

  private _at(slug: string, property: string, option?: string): Record<string, string> {
    const params: Record<string, string> = { slug, property_id: property };
    if (option !== undefined) params.pk = option;
    return params;
  }

  /** One page of options. Use `iterate` to follow pages automatically. */
  list(
    slug: string,
    property: string,
    params?: ListCustomerPropertyOptionsParams
  ): Promise<Page<CustomerPropertyOption>> {
    return this.doList(this._at(slug, property), params as Record<string, unknown>);
  }

  /** Every option of the property, following pages automatically. */
  iterate(
    slug: string,
    property: string,
    params?: Omit<ListCustomerPropertyOptionsParams, "offset" | "count">
  ): AsyncGenerator<CustomerPropertyOption> {
    return this.doIterate(this._at(slug, property), params as Record<string, unknown>);
  }

  /** The one option with this `name`, server-side via `?name=`; throws if none or several match. */
  findByName(slug: string, property: string, name: string): Promise<CustomerPropertyOption> {
    return this.doFindOne({ name }, this._at(slug, property));
  }

  retrieve(slug: string, property: string, option: string): Promise<CustomerPropertyOption> {
    return this.doRetrieve(this._at(slug, property, option));
  }

  create(slug: string, property: string, data: CreateCustomerPropertyOption): Promise<CustomerPropertyOption> {
    return this.doCreate(data, this._at(slug, property));
  }

  update(
    slug: string,
    property: string,
    option: string,
    data: UpdateCustomerPropertyOption
  ): Promise<CustomerPropertyOption> {
    return this.doUpdate(data, this._at(slug, property, option));
  }

  delete(slug: string, property: string, option: string): Promise<void> {
    return this.doDelete(this._at(slug, property, option));
  }
}
