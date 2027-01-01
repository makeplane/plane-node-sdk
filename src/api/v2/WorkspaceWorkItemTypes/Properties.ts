import { Page } from "../../../models/v2/common";
import { WorkItemPropertyWithContexts } from "../../../models/v2/WorkItemProperty";
import { AnyOperationId, V2Resource } from "../kernel/resource";
import {
  ListWorkItemTypePropertiesParams,
  PROPERTY_LINK_MAX_IDS,
  WorkItemTypePropertyField,
  WorkItemTypePropertyShapeParams,
} from "../WorkItemTypes/Properties";

/**
 * Properties linked to a workspace-scoped type — `link`/`unlink` plus reads; the
 * definitions live on `WorkspaceWorkItemProperties`.
 *
 * Reached flat — `v2.workspaces.workItemTypes.properties.list(slug, type)` — or from a
 * fetched workspace-scoped type: `type.properties.list()`.
 */
export class WorkspaceWorkItemTypeProperties extends V2Resource<WorkItemPropertyWithContexts, never, never> {
  protected path = "/workspaces/{slug}/work-item-types/{type_id}/properties/";
  protected operations: Record<string, AnyOperationId> = {
    list: "workspace_work_item_type_properties_list",
    retrieve: "workspace_work_item_type_properties_retrieve",
    link: "workspace_work_item_type_properties_attach",
    linkAndUnlink: "workspace_work_item_type_properties_attach",
    unlink: "workspace_work_item_type_properties_detach",
  };

  private _at(slug: string, type: string, property?: string): Record<string, string> {
    const params: Record<string, string> = { slug, type_id: type };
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
    type: string,
    params: ListWorkItemTypePropertiesParams & { fields: readonly F[] }
  ): Promise<Page<Pick<WorkItemPropertyWithContexts, F | "id">>>;
  /** One page of `WorkItemProperty` rows. Use `iterate` to follow pages automatically. */
  list(
    slug: string,
    type: string,
    params?: ListWorkItemTypePropertiesParams
  ): Promise<Page<WorkItemPropertyWithContexts>>;
  list(
    slug: string,
    type: string,
    params?: ListWorkItemTypePropertiesParams
  ): Promise<Page<WorkItemPropertyWithContexts>> {
    return this.doList(this._at(slug, type), params as Record<string, unknown>);
  }

  /** Every property linked to the workspace-scoped type, following pages automatically. */
  iterate<F extends Exclude<WorkItemTypePropertyField, "all"> & keyof WorkItemPropertyWithContexts>(
    slug: string,
    type: string,
    params: Omit<ListWorkItemTypePropertiesParams, "offset" | "count"> & {
      fields: readonly F[];
    }
  ): AsyncGenerator<Pick<WorkItemPropertyWithContexts, F | "id">>;
  /** Every property linked to the workspace-scoped type, following pages automatically. */
  iterate(
    slug: string,
    type: string,
    params?: Omit<ListWorkItemTypePropertiesParams, "offset" | "count">
  ): AsyncGenerator<WorkItemPropertyWithContexts>;
  iterate(
    slug: string,
    type: string,
    params?: Omit<ListWorkItemTypePropertiesParams, "offset" | "count">
  ): AsyncGenerator<WorkItemPropertyWithContexts> {
    return this.doIterate(this._at(slug, type), params as Record<string, unknown>);
  }

  retrieve<F extends Exclude<WorkItemTypePropertyField, "all"> & keyof WorkItemPropertyWithContexts>(
    slug: string,
    type: string,
    property: string,
    params: WorkItemTypePropertyShapeParams & { fields: readonly F[] }
  ): Promise<Pick<WorkItemPropertyWithContexts, F | "id">>;
  retrieve(
    slug: string,
    type: string,
    property: string,
    params?: WorkItemTypePropertyShapeParams
  ): Promise<WorkItemPropertyWithContexts>;
  retrieve(
    slug: string,
    type: string,
    property: string,
    params?: WorkItemTypePropertyShapeParams
  ): Promise<WorkItemPropertyWithContexts> {
    return this.doRetrieve(this._at(slug, type, property), params as Record<string, unknown>);
  }

  /**
   * Link already-defined workspace properties to the workspace-scoped type: 1..`PROPERTY_LINK_MAX_IDS` (50) ids per
   * call. Resolves to the ids newly linked — one that was already linked is left out.
   */
  link(slug: string, type: string, propertyIds: string[]): Promise<string[]> {
    return this.doBridgeAt(this.urlFor("link", this._at(slug, type)), "add", propertyIds, PROPERTY_LINK_MAX_IDS);
  }

  /**
   * `link` some properties and unlink others in one step: either all of it happens or none of it. Either list can be
   * empty, and the two together can hold `PROPERTY_LINK_MAX_IDS` (50) ids. Resolves to the ids that changed.
   */
  async linkAndUnlink(
    slug: string,
    type: string,
    linkIds: string[],
    unlinkIds: string[]
  ): Promise<{ added: string[]; removed: string[] }> {
    this.checkBridge("link or unlink", [...linkIds, ...unlinkIds], PROPERTY_LINK_MAX_IDS);
    return this.doCustomAction("linkAndUnlink", {
      pathParams: this._at(slug, type),
      data: { add: linkIds, remove: unlinkIds },
    });
  }

  /** Unlink one property from the workspace-scoped type. Deletes that property's values on every work item of the type; the definition itself stays. */
  unlink(slug: string, type: string, property: string): Promise<void> {
    return this.doDelete(this._at(slug, type, property));
  }
}
