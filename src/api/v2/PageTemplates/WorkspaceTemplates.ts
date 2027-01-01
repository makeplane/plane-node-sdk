import { Page } from "../../../models/v2/common";
import { PageTemplate, UpdatePageTemplate, CreatePageTemplate } from "../../../models/v2/PageTemplate";
import { FIELDS, ORDER_BY } from "../generated/constants";
import { AnyOperationId, V2Resource } from "../kernel/resource";

export type WorkspacePageTemplateField = (typeof FIELDS)["workspace_page_templates_list"][number];
export type WorkspacePageTemplateOrderBy = (typeof ORDER_BY)["workspace_page_templates_list"][number];

export interface ListWorkspacePageTemplatesParams {
  fields?: readonly WorkspacePageTemplateField[];
  is_published?: boolean;
  name?: string;
  short_id?: string;
  search?: string;
  /** `"all"` also returns the templates that belong to projects, not only the workspace's own. */
  scope?: "all";
  order_by?: WorkspacePageTemplateOrderBy;
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/** `?fields=` on a single-row read or write. */
export interface WorkspacePageTemplateFieldsParams {
  fields?: readonly WorkspacePageTemplateField[];
}

/**
 * Workspace-scoped page templates. Same row shape as `ProjectPageTemplates`.
 *
 * Reached flat — `v2.workspaces.pageTemplates.list(slug)` — or from a fetched workspace:
 * `workspace.pageTemplates.list()`.
 */
export class WorkspacePageTemplates extends V2Resource<PageTemplate, CreatePageTemplate, UpdatePageTemplate> {
  protected path = "/workspaces/{slug}/page-templates/";
  protected operations: Record<string, AnyOperationId> = {
    list: "workspace_page_templates_list",
    retrieve: "workspace_page_templates_retrieve",
    create: "workspace_page_templates_create",
    update: "workspace_page_templates_partial_update",
    delete: "workspace_page_templates_destroy",
  };

  /**
   * One page of `PageTemplate` rows. Use `iterate` to follow pages automatically.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<WorkspacePageTemplateField, "all"> & keyof PageTemplate>(
    slug: string,
    params: ListWorkspacePageTemplatesParams & { fields: readonly F[] }
  ): Promise<Page<Pick<PageTemplate, F | "id">>>;
  /** One page of `PageTemplate` rows. Use `iterate` to follow pages automatically. */
  list(slug: string, params?: ListWorkspacePageTemplatesParams): Promise<Page<PageTemplate>>;
  list(slug: string, params?: ListWorkspacePageTemplatesParams): Promise<Page<PageTemplate>> {
    return this.doList({ slug }, params as Record<string, unknown>);
  }

  /** Every workspace page template, following pages automatically. */
  iterate<F extends Exclude<WorkspacePageTemplateField, "all"> & keyof PageTemplate>(
    slug: string,
    params: Omit<ListWorkspacePageTemplatesParams, "offset" | "count"> & { fields: readonly F[] }
  ): AsyncGenerator<Pick<PageTemplate, F | "id">>;
  /** Every workspace page template, following pages automatically. */
  iterate(
    slug: string,
    params?: Omit<ListWorkspacePageTemplatesParams, "offset" | "count">
  ): AsyncGenerator<PageTemplate>;
  iterate(
    slug: string,
    params?: Omit<ListWorkspacePageTemplatesParams, "offset" | "count">
  ): AsyncGenerator<PageTemplate> {
    return this.doIterate({ slug }, params as Record<string, unknown>);
  }

  retrieve<F extends Exclude<WorkspacePageTemplateField, "all"> & keyof PageTemplate>(
    slug: string,
    template: string,
    params: WorkspacePageTemplateFieldsParams & { fields: readonly F[] }
  ): Promise<Pick<PageTemplate, F | "id">>;
  retrieve(slug: string, template: string, params?: WorkspacePageTemplateFieldsParams): Promise<PageTemplate>;
  retrieve(slug: string, template: string, params?: WorkspacePageTemplateFieldsParams): Promise<PageTemplate> {
    return this.doRetrieve({ slug, pk: template }, params as Record<string, unknown>);
  }

  /** The one page template with this name; throws if none or several match. */
  findByName(slug: string, name: string): Promise<PageTemplate> {
    return this.doFindOne({ name }, { slug });
  }

  create<F extends Exclude<WorkspacePageTemplateField, "all"> & keyof PageTemplate>(
    slug: string,
    data: CreatePageTemplate,
    params: WorkspacePageTemplateFieldsParams & { fields: readonly F[] }
  ): Promise<Pick<PageTemplate, F | "id">>;
  create(slug: string, data: CreatePageTemplate, params?: WorkspacePageTemplateFieldsParams): Promise<PageTemplate>;
  create(slug: string, data: CreatePageTemplate, params?: WorkspacePageTemplateFieldsParams): Promise<PageTemplate> {
    return this.doCreate(data, { slug }, params as Record<string, unknown>);
  }

  update<F extends Exclude<WorkspacePageTemplateField, "all"> & keyof PageTemplate>(
    slug: string,
    template: string,
    data: UpdatePageTemplate,
    params: WorkspacePageTemplateFieldsParams & { fields: readonly F[] }
  ): Promise<Pick<PageTemplate, F | "id">>;
  update(
    slug: string,
    template: string,
    data: UpdatePageTemplate,
    params?: WorkspacePageTemplateFieldsParams
  ): Promise<PageTemplate>;
  update(
    slug: string,
    template: string,
    data: UpdatePageTemplate,
    params?: WorkspacePageTemplateFieldsParams
  ): Promise<PageTemplate> {
    return this.doUpdate(data, { slug, pk: template }, params as Record<string, unknown>);
  }

  delete(slug: string, template: string): Promise<void> {
    return this.doDelete({ slug, pk: template });
  }
}
