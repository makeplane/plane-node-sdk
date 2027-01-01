import { Page } from "../../../models/v2/common";
import { CustomerRequest, UpdateCustomerRequest, CreateCustomerRequest } from "../../../models/v2/CustomerRequest";
import { FIELDS, ORDER_BY } from "../generated/constants";
import { LoadedMeta, LoadsNavigableRows, NavigationFactories, owned } from "../kernel/loaded";
import { AnyOperationId } from "../kernel/resource";
import { V2Transport } from "../kernel/transport";
import {
  CUSTOMER_REQUEST_ID_NAMES,
  CustomerRequestNavigation,
  LoadedCustomerRequest,
  LoadedCustomerRequestRow,
} from "../loaded/CustomerRequest";
import { CustomerRequestWorkItems } from "./RequestWorkItems";

export type CustomerRequestField = (typeof FIELDS)["customer_requests_list"][number];
export type CustomerRequestOrderBy = (typeof ORDER_BY)["customer_requests_list"][number];

export interface ListCustomerRequestsParams {
  fields?: readonly CustomerRequestField[];
  name__icontains?: string;
  search?: string;
  order_by?: CustomerRequestOrderBy;
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/** `?fields=` on a single-row read or write. The golden declares no `?expand=` on this family. */
export interface CustomerRequestShapeParams {
  fields?: readonly CustomerRequestField[];
}

/**
 * Requests raised by a customer.
 *
 * Reached flat — `v2.workspaces.customers.requests.list(slug, customer)` — or from a
 * fetched customer: `customer.requests.list()`. Every row-returning method answers a
 * {@link LoadedCustomerRequest}, which reaches the request's work items.
 */
export class CustomerRequests extends LoadsNavigableRows<
  CustomerRequest,
  CreateCustomerRequest,
  UpdateCustomerRequest,
  CustomerRequestNavigation
> {
  protected path = "/workspaces/{slug}/customers/{customer_id}/requests/";
  protected operations: Record<string, AnyOperationId> = {
    list: "customer_requests_list",
    retrieve: "customer_requests_retrieve",
    create: "customer_requests_create",
    update: "customer_requests_partial_update",
    delete: "customer_requests_destroy",
  };
  protected loadedIdNames = CUSTOMER_REQUEST_ID_NAMES;

  /** `add`/`remove` work items linked to a request — see {@link CustomerRequestWorkItems}. */
  public workItems: CustomerRequestWorkItems;

  constructor(transport: V2Transport) {
    super(transport);
    this.workItems = new CustomerRequestWorkItems(transport);
  }

  protected navigationOf(meta: LoadedMeta): NavigationFactories<CustomerRequestNavigation> {
    const ids = meta.ids as [string, string, string];
    return {
      workItems: () => owned(this.workItems, ids, meta.idNames),
    };
  }

  private _at(slug: string, customer: string, request?: string): Record<string, string> {
    const params: Record<string, string> = { slug, customer_id: customer };
    if (request !== undefined) params.pk = request;
    return params;
  }

  /**
   * One page of `CustomerRequest` rows. Use `iterate` to follow pages automatically.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<CustomerRequestField, "all"> & keyof CustomerRequest>(
    slug: string,
    customer: string,
    params: ListCustomerRequestsParams & { fields: readonly F[] }
  ): Promise<Page<LoadedCustomerRequestRow<Pick<CustomerRequest, F | "id">>>>;
  /** One page of `CustomerRequest` rows. Use `iterate` to follow pages automatically. */
  list(slug: string, customer: string, params?: ListCustomerRequestsParams): Promise<Page<LoadedCustomerRequest>>;
  async list(
    slug: string,
    customer: string,
    params?: ListCustomerRequestsParams
  ): Promise<Page<LoadedCustomerRequest>> {
    const page = await this.doList(this._at(slug, customer), params as Record<string, unknown>);
    return this.loadPage(page, [slug, customer], params?.fields);
  }

  /** Every request, following pages automatically. */
  iterate<F extends Exclude<CustomerRequestField, "all"> & keyof CustomerRequest>(
    slug: string,
    customer: string,
    params: Omit<ListCustomerRequestsParams, "offset" | "count"> & { fields: readonly F[] }
  ): AsyncGenerator<LoadedCustomerRequestRow<Pick<CustomerRequest, F | "id">>>;
  /** Every request, following pages automatically. */
  iterate(
    slug: string,
    customer: string,
    params?: Omit<ListCustomerRequestsParams, "offset" | "count">
  ): AsyncGenerator<LoadedCustomerRequest>;
  iterate(
    slug: string,
    customer: string,
    params?: Omit<ListCustomerRequestsParams, "offset" | "count">
  ): AsyncGenerator<LoadedCustomerRequest> {
    return this.loadIterate(
      this.doIterate(this._at(slug, customer), params as Record<string, unknown>),
      [slug, customer],
      params?.fields
    );
  }

  retrieve<F extends Exclude<CustomerRequestField, "all"> & keyof CustomerRequest>(
    slug: string,
    customer: string,
    request: string,
    params: { fields: readonly F[] }
  ): Promise<LoadedCustomerRequestRow<Pick<CustomerRequest, F | "id">>>;
  retrieve(
    slug: string,
    customer: string,
    request: string,
    params?: { fields?: readonly CustomerRequestField[] }
  ): Promise<LoadedCustomerRequest>;
  async retrieve(
    slug: string,
    customer: string,
    request: string,
    params?: { fields?: readonly CustomerRequestField[] }
  ): Promise<LoadedCustomerRequest> {
    const row = await this.doRetrieve(this._at(slug, customer, request), params as Record<string, unknown>);
    return this.load(row, [slug, customer], params?.fields);
  }

  create<F extends Exclude<CustomerRequestField, "all"> & keyof CustomerRequest>(
    slug: string,
    customer: string,
    data: CreateCustomerRequest,
    params: CustomerRequestShapeParams & { fields: readonly F[] }
  ): Promise<LoadedCustomerRequestRow<Pick<CustomerRequest, F | "id">>>;
  create(
    slug: string,
    customer: string,
    data: CreateCustomerRequest,
    params?: CustomerRequestShapeParams
  ): Promise<LoadedCustomerRequest>;
  async create(
    slug: string,
    customer: string,
    data: CreateCustomerRequest,
    params?: CustomerRequestShapeParams
  ): Promise<LoadedCustomerRequest> {
    const row = await this.doCreate(data, this._at(slug, customer), params as Record<string, unknown>);
    return this.load(row, [slug, customer], params?.fields);
  }

  update<F extends Exclude<CustomerRequestField, "all"> & keyof CustomerRequest>(
    slug: string,
    customer: string,
    request: string,
    data: UpdateCustomerRequest,
    params: CustomerRequestShapeParams & { fields: readonly F[] }
  ): Promise<LoadedCustomerRequestRow<Pick<CustomerRequest, F | "id">>>;
  update(
    slug: string,
    customer: string,
    request: string,
    data: UpdateCustomerRequest,
    params?: CustomerRequestShapeParams
  ): Promise<LoadedCustomerRequest>;
  async update(
    slug: string,
    customer: string,
    request: string,
    data: UpdateCustomerRequest,
    params?: CustomerRequestShapeParams
  ): Promise<LoadedCustomerRequest> {
    const row = await this.doUpdate(data, this._at(slug, customer, request), params as Record<string, unknown>);
    return this.load(row, [slug, customer], params?.fields);
  }

  delete(slug: string, customer: string, request: string): Promise<void> {
    return this.doDelete(this._at(slug, customer, request));
  }
}
