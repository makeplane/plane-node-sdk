import { Page } from "../../../models/v2/common";
import { WorkItemProperty } from "../../../models/v2/WorkItemProperty";
import { EXPAND, FIELDS, ORDER_BY } from "../generated/constants";
import { AnyOperationId, V2Resource } from "../kernel/resource";

/** The attach endpoint's own cap on one call's ids — lower than `BRIDGE_MAX_IDS`. */
export const PROPERTY_LINK_MAX_IDS = 50;

export type WorkItemTypePropertyField = (typeof FIELDS)["work_item_type_properties_list"][number];
/** `options` and `contexts`, as full rows. */
export type WorkItemTypePropertyExpand = (typeof EXPAND)["work_item_type_properties_list"][number];
export type WorkItemTypePropertyOrderBy = (typeof ORDER_BY)["work_item_type_properties_list"][number];

export interface ListWorkItemTypePropertiesParams {
  fields?: readonly WorkItemTypePropertyField[];
  expand?: readonly WorkItemTypePropertyExpand[];
  order_by?: WorkItemTypePropertyOrderBy;
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/** `?fields=`/`?expand=` on a single linked property. */
export interface WorkItemTypePropertyShapeParams {
  fields?: readonly WorkItemTypePropertyField[];
  expand?: readonly WorkItemTypePropertyExpand[];
}

/**
 * Custom properties linked to a project-scoped work item type — `link`/`unlink` plus
 * reads; the definitions themselves live on `WorkItemProperties`.
 *
 * Reached flat — `v2.workspaces.projects.workItemTypes.properties.list(slug, project, type)` — or
 * from a fetched type: `type.properties.list()`. The verbs copy the web app's CTA, which
 * is why they are `link`/`unlink` rather than `add`/`remove`.
 */
export class WorkItemTypeProperties extends V2Resource<WorkItemProperty, never, never> {
  protected path = "/workspaces/{slug}/projects/{project_id}/work-item-types/{type_id}/properties/";
  protected operations: Record<string, AnyOperationId> = {
    list: "work_item_type_properties_list",
    retrieve: "work_item_type_properties_retrieve",
    link: "work_item_type_properties_attach",
    unlink: "work_item_type_properties_detach",
  };

  private _at(slug: string, project: string, type: string, property?: string): Record<string, string> {
    const params: Record<string, string> = { slug, project_id: project, type_id: type };
    if (property !== undefined) params.pk = property;
    return params;
  }

  /**
   * One page of `WorkItemProperty` rows. Use `iterate` to follow pages automatically.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<WorkItemTypePropertyField, "all"> & keyof WorkItemProperty>(
    slug: string,
    project: string,
    type: string,
    params: ListWorkItemTypePropertiesParams & { fields: readonly F[] }
  ): Promise<Page<Pick<WorkItemProperty, F | "id">>>;
  /** One page of `WorkItemProperty` rows. Use `iterate` to follow pages automatically. */
  list(
    slug: string,
    project: string,
    type: string,
    params?: ListWorkItemTypePropertiesParams
  ): Promise<Page<WorkItemProperty>>;
  list(
    slug: string,
    project: string,
    type: string,
    params?: ListWorkItemTypePropertiesParams
  ): Promise<Page<WorkItemProperty>> {
    return this.doList(this._at(slug, project, type), params as Record<string, unknown>);
  }

  /** Every property linked to the type, following pages automatically. */
  iterate<F extends Exclude<WorkItemTypePropertyField, "all"> & keyof WorkItemProperty>(
    slug: string,
    project: string,
    type: string,
    params: Omit<ListWorkItemTypePropertiesParams, "offset" | "count"> & {
      fields: readonly F[];
    }
  ): AsyncGenerator<Pick<WorkItemProperty, F | "id">>;
  /** Every property linked to the type, following pages automatically. */
  iterate(
    slug: string,
    project: string,
    type: string,
    params?: Omit<ListWorkItemTypePropertiesParams, "offset" | "count">
  ): AsyncGenerator<WorkItemProperty>;
  iterate(
    slug: string,
    project: string,
    type: string,
    params?: Omit<ListWorkItemTypePropertiesParams, "offset" | "count">
  ): AsyncGenerator<WorkItemProperty> {
    return this.doIterate(this._at(slug, project, type), params as Record<string, unknown>);
  }

  retrieve<F extends Exclude<WorkItemTypePropertyField, "all"> & keyof WorkItemProperty>(
    slug: string,
    project: string,
    type: string,
    property: string,
    params: WorkItemTypePropertyShapeParams & { fields: readonly F[] }
  ): Promise<Pick<WorkItemProperty, F | "id">>;
  retrieve(
    slug: string,
    project: string,
    type: string,
    property: string,
    params?: WorkItemTypePropertyShapeParams
  ): Promise<WorkItemProperty>;
  retrieve(
    slug: string,
    project: string,
    type: string,
    property: string,
    params?: WorkItemTypePropertyShapeParams
  ): Promise<WorkItemProperty> {
    return this.doRetrieve(this._at(slug, project, type, property), params as Record<string, unknown>);
  }

  /**
   * Link already-defined properties to the type: 1..`PROPERTY_LINK_MAX_IDS` (50) ids per call. Resolves to the ids
   * newly linked — one that was already linked is left out.
   *
   * `unlink` takes properties off the type in the same step, so either all of it happens or none of it. `propertyIds` can
   * be empty then.
   */
  async link(
    slug: string,
    project: string,
    type: string,
    propertyIds: string[],
    options: { unlink?: string[] } = {}
  ): Promise<string[]> {
    const { unlink } = options;
    if (unlink === undefined) {
      return this.doBridgeAt(
        this.urlFor("link", this._at(slug, project, type)),
        "add",
        propertyIds,
        PROPERTY_LINK_MAX_IDS
      );
    }
    if (propertyIds.length > 0) this.checkBridge("add", propertyIds, PROPERTY_LINK_MAX_IDS);
    this.checkBridge("remove", unlink, PROPERTY_LINK_MAX_IDS);
    const response = await this.doCustomAction<{ added: string[] }>("link", {
      pathParams: this._at(slug, project, type),
      data: { add: propertyIds, remove: unlink },
    });
    return response.added;
  }

  /** Unlink one property from the type. Deletes that property's values on every work item of the type; the definition itself stays. */
  unlink(slug: string, project: string, type: string, property: string): Promise<void> {
    return this.doDelete(this._at(slug, project, type, property));
  }
}
