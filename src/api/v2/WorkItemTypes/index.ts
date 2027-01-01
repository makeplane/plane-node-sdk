import {
  WorkItemType,
  UpdateWorkItemType,
  WorkItemTypeSchema,
  CreateWorkItemType,
} from "../../../models/v2/WorkItemType";
import { Page } from "../../../models/v2/common";
import { EXPAND, FIELDS, ORDER_BY } from "../generated/constants";
import { LoadedMeta, LoadsNavigableRows, NavigationFactories, owned } from "../kernel/loaded";
import { AnyOperationId } from "../kernel/resource";
import { V2Transport } from "../kernel/transport";
import {
  LoadedWorkItemType,
  LoadedWorkItemTypeRow,
  WORK_ITEM_TYPE_ID_NAMES,
  WorkItemTypeNavigation,
} from "../loaded/WorkItemType";
import { WorkItemTypeProperties } from "./Properties";

export type WorkItemTypeField = (typeof FIELDS)["work_item_types_list"][number];
/** The type's custom properties as full rows, answered under `$loaded.expanded.properties`. */
export type WorkItemTypeExpand = (typeof EXPAND)["work_item_types_list"][number];
export type WorkItemTypeOrderBy = (typeof ORDER_BY)["work_item_types_list"][number];

export interface ListWorkItemTypesParams {
  fields?: readonly WorkItemTypeField[];
  expand?: readonly WorkItemTypeExpand[];
  name?: string;
  external_id?: string;
  external_source?: string;
  search?: string;
  order_by?: WorkItemTypeOrderBy;
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/** `?fields=`/`?expand=` on a single-row read or write. */
export interface WorkItemTypeShapeParams {
  fields?: readonly WorkItemTypeField[];
  expand?: readonly WorkItemTypeExpand[];
}

/**
 * Project-scoped work item types; `schema`/`enable`/`import` exist only here.
 *
 * Reached flat — `v2.workspaces.projects.workItemTypes.list(slug, project)` — or from a fetched
 * project: `project.workItemTypes.list()`. Every row-returning method answers a
 * {@link LoadedWorkItemType}, so `type.properties.link([...])` repeats no id. `properties`
 * attaches the link/unlink resource; the definitions themselves live on
 * `WorkItemProperties`.
 */
export class WorkItemTypes extends LoadsNavigableRows<
  WorkItemType,
  CreateWorkItemType,
  UpdateWorkItemType,
  WorkItemTypeNavigation
> {
  protected path = "/workspaces/{slug}/projects/{project_id}/work-item-types/";
  protected extraPaths = {
    // The API spells this verb with a hyphen while the method is `markDefault`, and the
    // `operations` key has to be the method name (`operations-coverage.test.ts`). A
    // template override carries the spelling so neither has to bend.
    markDefault: "/workspaces/{slug}/projects/{project_id}/work-item-types/{type_id}/mark-default/",
    removeImported: "/workspaces/{slug}/projects/{project_id}/work-item-types/import/",
  };
  protected operations: Record<string, AnyOperationId> = {
    list: "work_item_types_list",
    retrieve: "work_item_types_retrieve",
    create: "work_item_types_create",
    update: "work_item_types_partial_update",
    enable: "work_item_types_enable",
    markDefault: "work_item_types_mark_default",
    delete: "work_item_types_destroy",
    import: "work_item_types_import",
    removeImported: "work_item_types_remove_imported",
    schema: "work_item_types_schema",
  };
  protected loadedIdNames = WORK_ITEM_TYPE_ID_NAMES;
  protected expandedUnderLoaded = ["properties"];

  /** The custom properties attached to a type. */
  public properties: WorkItemTypeProperties;

  constructor(transport: V2Transport) {
    super(transport);
    this.properties = new WorkItemTypeProperties(transport);
  }

  protected navigationOf(meta: LoadedMeta): NavigationFactories<WorkItemTypeNavigation> {
    const ids = meta.ids as [string, string, string];
    return { properties: () => owned(this.properties, ids, meta.idNames) };
  }

  /**
   * One page of `WorkItemType` rows. Use `iterate` to follow pages automatically.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<WorkItemTypeField, "all"> & keyof WorkItemType>(
    slug: string,
    project: string,
    params: ListWorkItemTypesParams & { fields: readonly F[] }
  ): Promise<Page<LoadedWorkItemTypeRow<Pick<WorkItemType, F | "id">>>>;
  /** One page of `WorkItemType` rows. Use `iterate` to follow pages automatically. */
  list(slug: string, project: string, params?: ListWorkItemTypesParams): Promise<Page<LoadedWorkItemType>>;
  async list(slug: string, project: string, params?: ListWorkItemTypesParams): Promise<Page<LoadedWorkItemType>> {
    const page = await this.doList({ slug, project_id: project }, params as Record<string, unknown>);
    return this.loadPage(page, [slug, project], params?.fields);
  }

  /** Every work item type in the project, following pages automatically — navigable rows included. */
  iterate<F extends Exclude<WorkItemTypeField, "all"> & keyof WorkItemType>(
    slug: string,
    project: string,
    params: Omit<ListWorkItemTypesParams, "offset" | "count"> & { fields: readonly F[] }
  ): AsyncGenerator<LoadedWorkItemTypeRow<Pick<WorkItemType, F | "id">>>;
  /** Every work item type in the project, following pages automatically — navigable rows included. */
  iterate(
    slug: string,
    project: string,
    params?: Omit<ListWorkItemTypesParams, "offset" | "count">
  ): AsyncGenerator<LoadedWorkItemType>;
  iterate(
    slug: string,
    project: string,
    params?: Omit<ListWorkItemTypesParams, "offset" | "count">
  ): AsyncGenerator<LoadedWorkItemType> {
    return this.loadIterate(
      this.doIterate({ slug, project_id: project }, params as Record<string, unknown>),
      [slug, project],
      params?.fields
    );
  }

  retrieve<F extends Exclude<WorkItemTypeField, "all"> & keyof WorkItemType>(
    slug: string,
    project: string,
    type: string,
    params: WorkItemTypeShapeParams & { fields: readonly F[] }
  ): Promise<LoadedWorkItemTypeRow<Pick<WorkItemType, F | "id">>>;
  retrieve(slug: string, project: string, type: string, params?: WorkItemTypeShapeParams): Promise<LoadedWorkItemType>;
  async retrieve(
    slug: string,
    project: string,
    type: string,
    params?: WorkItemTypeShapeParams
  ): Promise<LoadedWorkItemType> {
    const row = await this.doRetrieve({ slug, project_id: project, pk: type }, params as Record<string, unknown>);
    return this.load(row, [slug, project], params?.fields);
  }

  /** The one type with this name; throws if none or several match. Answers the same navigable row `retrieve` does. */
  async findByName(slug: string, project: string, name: string): Promise<LoadedWorkItemType> {
    const row = await this.doFindOne({ name }, { slug, project_id: project });
    return this.load(row, [slug, project]);
  }

  create<F extends Exclude<WorkItemTypeField, "all"> & keyof WorkItemType>(
    slug: string,
    project: string,
    data: CreateWorkItemType,
    params: WorkItemTypeShapeParams & { fields: readonly F[] }
  ): Promise<LoadedWorkItemTypeRow<Pick<WorkItemType, F | "id">>>;
  create(
    slug: string,
    project: string,
    data: CreateWorkItemType,
    params?: WorkItemTypeShapeParams
  ): Promise<LoadedWorkItemType>;
  async create(
    slug: string,
    project: string,
    data: CreateWorkItemType,
    params?: WorkItemTypeShapeParams
  ): Promise<LoadedWorkItemType> {
    const row = await this.doCreate(data, { slug, project_id: project }, params as Record<string, unknown>);
    return this.load(row, [slug, project], params?.fields);
  }

  update<F extends Exclude<WorkItemTypeField, "all"> & keyof WorkItemType>(
    slug: string,
    project: string,
    type: string,
    data: UpdateWorkItemType,
    params: WorkItemTypeShapeParams & { fields: readonly F[] }
  ): Promise<LoadedWorkItemTypeRow<Pick<WorkItemType, F | "id">>>;
  update(
    slug: string,
    project: string,
    type: string,
    data: UpdateWorkItemType,
    params?: WorkItemTypeShapeParams
  ): Promise<LoadedWorkItemType>;
  async update(
    slug: string,
    project: string,
    type: string,
    data: UpdateWorkItemType,
    params?: WorkItemTypeShapeParams
  ): Promise<LoadedWorkItemType> {
    const row = await this.doUpdate(data, { slug, project_id: project, pk: type }, params as Record<string, unknown>);
    return this.load(row, [slug, project], params?.fields);
  }

  delete(slug: string, project: string, type: string): Promise<void> {
    return this.doDelete({ slug, project_id: project, pk: type });
  }

  /** Mark this type as the project's default. Answers the updated row, navigable. */
  markDefault<F extends Exclude<WorkItemTypeField, "all"> & keyof WorkItemType>(
    slug: string,
    project: string,
    type: string,
    params: WorkItemTypeShapeParams & { fields: readonly F[] }
  ): Promise<LoadedWorkItemTypeRow<Pick<WorkItemType, F | "id">>>;
  /** Mark this type as the project's default. Answers the updated row, navigable. */
  markDefault(
    slug: string,
    project: string,
    type: string,
    params?: WorkItemTypeShapeParams
  ): Promise<LoadedWorkItemType>;
  async markDefault(
    slug: string,
    project: string,
    type: string,
    params?: WorkItemTypeShapeParams
  ): Promise<LoadedWorkItemType> {
    const row = await this.doCustomAction<WorkItemType>("markDefault", {
      method: "POST",
      pathParams: { slug, project_id: project, type_id: type },
      params: params as Record<string, unknown>,
    });
    return this.load(row, [slug, project], params?.fields);
  }

  /** The type's writable fields + custom properties as a form would render them; `include` inlines extra option lists. */
  schema(slug: string, project: string, type: string, params?: { include?: string }): Promise<WorkItemTypeSchema> {
    return this.doCustomAction<WorkItemTypeSchema>("schema", {
      method: "GET",
      pathParams: { slug, project_id: project },
      pk: type,
      params: params as Record<string, unknown>,
    });
  }

  /** Enable the project's Epic type (idempotent). A collection-level action, so it has no pk. */
  enable<F extends Exclude<WorkItemTypeField, "all"> & keyof WorkItemType>(
    slug: string,
    project: string,
    params: WorkItemTypeShapeParams & { fields: readonly F[] }
  ): Promise<LoadedWorkItemTypeRow<Pick<WorkItemType, F | "id">>>;
  /** Enable the project's Epic type (idempotent). A collection-level action, so it has no pk. */
  enable(slug: string, project: string, params?: WorkItemTypeShapeParams): Promise<LoadedWorkItemType>;
  async enable(slug: string, project: string, params?: WorkItemTypeShapeParams): Promise<LoadedWorkItemType> {
    const row = await this.doCustomAction<WorkItemType>("enable", {
      method: "POST",
      pathParams: { slug, project_id: project },
      params: params as Record<string, unknown>,
      onCollection: true,
    });
    return this.load(row, [slug, project], params?.fields);
  }

  /** Add workspace-level types (1..100) to this project. Answers the types, as rows of this project. */
  import<F extends Exclude<WorkItemTypeField, "all"> & keyof WorkItemType>(
    slug: string,
    project: string,
    workItemTypeIds: string[],
    params: WorkItemTypeShapeParams & { fields: readonly F[] }
  ): Promise<LoadedWorkItemTypeRow<Pick<WorkItemType, F | "id">>[]>;
  /** Add workspace-level types (1..100) to this project. Answers the types, as rows of this project. */
  import(
    slug: string,
    project: string,
    workItemTypeIds: string[],
    params?: WorkItemTypeShapeParams
  ): Promise<LoadedWorkItemType[]>;
  async import(
    slug: string,
    project: string,
    workItemTypeIds: string[],
    params?: WorkItemTypeShapeParams
  ): Promise<LoadedWorkItemType[]> {
    const rows = await this.doCustomAction<WorkItemType[]>("import", {
      pathParams: { slug, project_id: project },
      data: { work_item_types: workItemTypeIds },
      params: params as Record<string, unknown>,
      onCollection: true,
    });
    // An API from before this answered rows sends 200 with no body; the import still happened.
    return Array.isArray(rows) ? rows.map((row) => this.load(row, [slug, project], params?.fields)) : [];
  }

  /**
   * Take workspace-level types out of this project. All or nothing: if one cannot go, none do, and `response.failures`
   * on the error names the ones in the way.
   */
  removeImported(slug: string, project: string, workItemTypeIds: string[]): Promise<void> {
    return this.doCustomAction<void>("removeImported", {
      method: "DELETE",
      pathParams: { slug, project_id: project },
      data: { work_item_types: workItemTypeIds },
    });
  }
}

export { PROPERTY_LINK_MAX_IDS, WorkItemTypeProperties } from "./Properties";
export type {
  ListWorkItemTypePropertiesParams,
  WorkItemTypePropertyExpand,
  WorkItemTypePropertyField,
  WorkItemTypePropertyOrderBy,
  WorkItemTypePropertyShapeParams,
} from "./Properties";
