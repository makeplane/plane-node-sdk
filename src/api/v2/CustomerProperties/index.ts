import { Page } from "../../../models/v2/common";
import {
  CustomerProperty,
  UpdateCustomerProperty,
  CustomerPropertyType,
  CreateCustomerProperty,
} from "../../../models/v2/CustomerProperty";
import { FIELDS, ORDER_BY } from "../generated/constants";
import { LoadedMeta, LoadsNavigableRows, NavigationFactories, owned } from "../kernel/loaded";
import { OperationId } from "../kernel/resource";
import { V2Transport } from "../kernel/transport";
import {
  CUSTOMER_PROPERTY_ID_NAMES,
  CustomerPropertyNavigation,
  LoadedCustomerProperty,
  LoadedCustomerPropertyRow,
} from "../loaded/CustomerProperty";
import { CustomerPropertyOptions } from "./Options";

export type CustomerPropertyField = (typeof FIELDS)["customer_properties_list"][number];
export type CustomerPropertyOrderBy = (typeof ORDER_BY)["customer_properties_list"][number];

export interface ListCustomerPropertiesParams {
  fields?: readonly CustomerPropertyField[];
  name?: string;
  /** The label a user sees in the UI, as opposed to `name`, which is the server-derived slug. */
  display_name?: string;
  is_active?: boolean;
  is_required?: boolean;
  property_type?: CustomerPropertyType;
  search?: string;
  order_by?: CustomerPropertyOrderBy;
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/** `?fields=` on a single-row read or write. */
export interface CustomerPropertyFieldsParams {
  fields?: readonly CustomerPropertyField[];
}

/**
 * Custom properties on a workspace's customers. Workspace-scoped, and unrelated to work-item properties.
 *
 * Reached flat — `v2.workspaces.customerProperties.list(slug)` — or from a fetched
 * workspace: `workspace.customerProperties.list()`. Every row-returning method answers a
 * {@link LoadedCustomerProperty}, whose option rows are reached as
 * `property.propertyOptions.list()` — **not** `options`, which is a real field on the row
 * (see `CustomerPropertyNavigation`).
 */
export class CustomerProperties extends LoadsNavigableRows<
  CustomerProperty,
  CreateCustomerProperty,
  UpdateCustomerProperty,
  CustomerPropertyNavigation
> {
  protected path = "/workspaces/{slug}/customer-properties/";
  protected operations: Record<string, OperationId> = {
    list: "customer_properties_list",
    retrieve: "customer_properties_retrieve",
    create: "customer_properties_create",
    update: "customer_properties_partial_update",
    delete: "customer_properties_destroy",
  };
  protected loadedIdNames = CUSTOMER_PROPERTY_ID_NAMES;

  /** The options of an `OPTION`-type property — see {@link CustomerPropertyOptions}; reached from a row as `propertyOptions`. */
  public options: CustomerPropertyOptions;

  constructor(transport: V2Transport) {
    super(transport);
    this.options = new CustomerPropertyOptions(transport);
  }

  protected navigationOf(meta: LoadedMeta): NavigationFactories<CustomerPropertyNavigation> {
    const ids = meta.ids as [string, string];
    return { propertyOptions: () => owned(this.options, ids, meta.idNames) };
  }

  /**
   * One page of `CustomerProperty` rows. Use `iterate` to follow pages automatically.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<CustomerPropertyField, "all"> & keyof CustomerProperty>(
    slug: string,
    params: ListCustomerPropertiesParams & { fields: readonly F[] }
  ): Promise<Page<LoadedCustomerPropertyRow<Pick<CustomerProperty, F | "id">>>>;
  /** One page of `CustomerProperty` rows. Use `iterate` to follow pages automatically. */
  list(slug: string, params?: ListCustomerPropertiesParams): Promise<Page<LoadedCustomerProperty>>;
  async list(slug: string, params?: ListCustomerPropertiesParams): Promise<Page<LoadedCustomerProperty>> {
    const page = await this.doList({ slug }, params as Record<string, unknown>);
    return this.loadPage(page, [slug], params?.fields);
  }

  /** Every customer property, following pages automatically. */
  iterate<F extends Exclude<CustomerPropertyField, "all"> & keyof CustomerProperty>(
    slug: string,
    params: Omit<ListCustomerPropertiesParams, "offset" | "count"> & { fields: readonly F[] }
  ): AsyncGenerator<LoadedCustomerPropertyRow<Pick<CustomerProperty, F | "id">>>;
  /** Every customer property, following pages automatically. */
  iterate(
    slug: string,
    params?: Omit<ListCustomerPropertiesParams, "offset" | "count">
  ): AsyncGenerator<LoadedCustomerProperty>;
  iterate(
    slug: string,
    params?: Omit<ListCustomerPropertiesParams, "offset" | "count">
  ): AsyncGenerator<LoadedCustomerProperty> {
    return this.loadIterate(this.doIterate({ slug }, params as Record<string, unknown>), [slug], params?.fields);
  }

  retrieve<F extends Exclude<CustomerPropertyField, "all"> & keyof CustomerProperty>(
    slug: string,
    property: string,
    params: { fields: readonly F[] }
  ): Promise<LoadedCustomerPropertyRow<Pick<CustomerProperty, F | "id">>>;
  retrieve(slug: string, property: string, params?: CustomerPropertyFieldsParams): Promise<LoadedCustomerProperty>;
  async retrieve(
    slug: string,
    property: string,
    params?: CustomerPropertyFieldsParams
  ): Promise<LoadedCustomerProperty> {
    const row = await this.doRetrieve({ slug, pk: property }, params as Record<string, unknown>);
    return this.load(row, [slug], params?.fields);
  }

  /** The one customer property with this `name` (the slugified key, not the display label); throws if none or several match. */
  async findByName(slug: string, name: string): Promise<LoadedCustomerProperty> {
    const row = await this.doFindOne({ name }, { slug });
    return this.load(row, [slug]);
  }

  /**
   * The one customer property with this display name; throws if none or several match.
   * `displayName` is the label a user sees in the UI — `name` is the slugified key the
   * server derives from it, so this is the lookup a person reaching for a property they
   * can see on screen actually wants.
   */
  async findByDisplayName(slug: string, displayName: string): Promise<LoadedCustomerProperty> {
    const row = await this.doFindOne({ display_name: displayName }, { slug });
    return this.load(row, [slug]);
  }

  create<F extends Exclude<CustomerPropertyField, "all"> & keyof CustomerProperty>(
    slug: string,
    data: CreateCustomerProperty,
    params: CustomerPropertyFieldsParams & { fields: readonly F[] }
  ): Promise<LoadedCustomerPropertyRow<Pick<CustomerProperty, F | "id">>>;
  create(
    slug: string,
    data: CreateCustomerProperty,
    params?: CustomerPropertyFieldsParams
  ): Promise<LoadedCustomerProperty>;
  async create(
    slug: string,
    data: CreateCustomerProperty,
    params?: CustomerPropertyFieldsParams
  ): Promise<LoadedCustomerProperty> {
    const row = await this.doCreate(data, { slug }, params as Record<string, unknown>);
    return this.load(row, [slug], params?.fields);
  }

  update<F extends Exclude<CustomerPropertyField, "all"> & keyof CustomerProperty>(
    slug: string,
    property: string,
    data: UpdateCustomerProperty,
    params: CustomerPropertyFieldsParams & { fields: readonly F[] }
  ): Promise<LoadedCustomerPropertyRow<Pick<CustomerProperty, F | "id">>>;
  update(
    slug: string,
    property: string,
    data: UpdateCustomerProperty,
    params?: CustomerPropertyFieldsParams
  ): Promise<LoadedCustomerProperty>;
  async update(
    slug: string,
    property: string,
    data: UpdateCustomerProperty,
    params?: CustomerPropertyFieldsParams
  ): Promise<LoadedCustomerProperty> {
    const row = await this.doUpdate(data, { slug, pk: property }, params as Record<string, unknown>);
    return this.load(row, [slug], params?.fields);
  }

  delete(slug: string, property: string): Promise<void> {
    return this.doDelete({ slug, pk: property });
  }
}

export { CustomerPropertyOptions } from "./Options";
export type { ListCustomerPropertyOptionsParams, CustomerPropertyOptionOrderBy } from "./Options";
