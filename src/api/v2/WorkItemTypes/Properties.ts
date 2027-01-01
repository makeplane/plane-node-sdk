import { Page } from "../../../models/v2/common";
import { WorkItemPropertyWithContexts } from "../../../models/v2/WorkItemProperty";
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
export class WorkItemTypeProperties extends V2Resource<WorkItemPropertyWithContexts, never, never> {
  protected path = "/workspaces/{slug}/projects/{project_id}/work-item-types/{type_id}/properties/";
  protected operations: Record<string, AnyOperationId> = {
    list: "work_item_type_properties_list",
    retrieve: "work_item_type_properties_retrieve",
    link: "work_item_type_properties_attach",
    linkAndUnlink: "work_item_type_properties_attach",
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
  list<F extends Exclude<WorkItemTypePropertyField, "all"> & keyof WorkItemPropertyWithContexts>(
    slug: string,
    project: string,
    type: string,
    params: ListWorkItemTypePropertiesParams & { fields: readonly F[] }
  ): Promise<Page<Pick<WorkItemPropertyWithContexts, F | "id">>>;
  /** One page of `WorkItemProperty` rows. Use `iterate` to follow pages automatically. */
  list(
    slug: string,
    project: string,
    type: string,
    params?: ListWorkItemTypePropertiesParams
  ): Promise<Page<WorkItemPropertyWithContexts>>;
  list(
    slug: string,
    project: string,
    type: string,
    params?: ListWorkItemTypePropertiesParams
  ): Promise<Page<WorkItemPropertyWithContexts>> {
    return this.doList(this._at(slug, project, type), params as Record<string, unknown>);
  }

  /** Every property linked to the type, following pages automatically. */
  iterate<F extends Exclude<WorkItemTypePropertyField, "all"> & keyof WorkItemPropertyWithContexts>(
    slug: string,
    project: string,
    type: string,
    params: Omit<ListWorkItemTypePropertiesParams, "offset" | "count"> & {
      fields: readonly F[];
    }
  ): AsyncGenerator<Pick<WorkItemPropertyWithContexts, F | "id">>;
  /** Every property linked to the type, following pages automatically. */
  iterate(
    slug: string,
    project: string,
    type: string,
    params?: Omit<ListWorkItemTypePropertiesParams, "offset" | "count">
  ): AsyncGenerator<WorkItemPropertyWithContexts>;
  iterate(
    slug: string,
    project: string,
    type: string,
    params?: Omit<ListWorkItemTypePropertiesParams, "offset" | "count">
  ): AsyncGenerator<WorkItemPropertyWithContexts> {
    return this.doIterate(this._at(slug, project, type), params as Record<string, unknown>);
  }

  retrieve<F extends Exclude<WorkItemTypePropertyField, "all"> & keyof WorkItemPropertyWithContexts>(
    slug: string,
    project: string,
    type: string,
    property: string,
    params: WorkItemTypePropertyShapeParams & { fields: readonly F[] }
  ): Promise<Pick<WorkItemPropertyWithContexts, F | "id">>;
  retrieve(
    slug: string,
    project: string,
    type: string,
    property: string,
    params?: WorkItemTypePropertyShapeParams
  ): Promise<WorkItemPropertyWithContexts>;
  retrieve(
    slug: string,
    project: string,
    type: string,
    property: string,
    params?: WorkItemTypePropertyShapeParams
  ): Promise<WorkItemPropertyWithContexts> {
    return this.doRetrieve(this._at(slug, project, type, property), params as Record<string, unknown>);
  }

  /**
   * Link already-defined properties to the type: 1..`PROPERTY_LINK_MAX_IDS` (50) ids per call. Resolves to the ids
   * newly linked — one that was already linked is left out.
   */
  link(slug: string, project: string, type: string, propertyIds: string[]): Promise<string[]> {
    return this.doBridgeAt(
      this.urlFor("link", this._at(slug, project, type)),
      "add",
      propertyIds,
      PROPERTY_LINK_MAX_IDS
    );
  }

  /**
   * `link` some properties and unlink others in one step: either all of it happens or none of it. Either list can be
   * empty, and the two together can hold `PROPERTY_LINK_MAX_IDS` (50) ids. Resolves to the ids that changed.
   */
  async linkAndUnlink(
    slug: string,
    project: string,
    type: string,
    linkIds: string[],
    unlinkIds: string[]
  ): Promise<{ added: string[]; removed: string[] }> {
    this.checkBridge("link or unlink", [...linkIds, ...unlinkIds], PROPERTY_LINK_MAX_IDS);
    return this.doCustomAction("linkAndUnlink", {
      pathParams: this._at(slug, project, type),
      data: { add: linkIds, remove: unlinkIds },
    });
  }

  /** Unlink one property from the type. Deletes that property's values on every work item of the type; the definition itself stays. */
  unlink(slug: string, project: string, type: string, property: string): Promise<void> {
    return this.doDelete(this._at(slug, project, type, property));
  }
}
