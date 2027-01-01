import { Page } from "../../../models/v2/common";
import { PageTemplate, UpdatePageTemplate, CreatePageTemplate } from "../../../models/v2/PageTemplate";
import { FIELDS, ORDER_BY } from "../generated/constants";
import { AnyOperationId, V2Resource } from "../kernel/resource";

export type ProjectPageTemplateField = (typeof FIELDS)["project_page_templates_list"][number];
export type ProjectPageTemplateOrderBy = (typeof ORDER_BY)["project_page_templates_list"][number];

export interface ListProjectPageTemplatesParams {
  fields?: readonly ProjectPageTemplateField[];
  is_published?: boolean;
  name?: string;
  short_id?: string;
  search?: string;
  order_by?: ProjectPageTemplateOrderBy;
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/** `?fields=` on a single-row read or write. */
export interface ProjectPageTemplateFieldsParams {
  fields?: readonly ProjectPageTemplateField[];
}

/**
 * Project-scoped page templates. Same row shape as `WorkspacePageTemplates`.
 *
 * Writes answer 409 `templates_managed_at_workspace` while the workspace manages templates for
 * its projects; use `v2.workspaces.pageTemplates` then.
 */
export class ProjectPageTemplates extends V2Resource<PageTemplate, CreatePageTemplate, UpdatePageTemplate> {
  protected path = "/workspaces/{slug}/projects/{project_id}/page-templates/";
  protected operations: Record<string, AnyOperationId> = {
    list: "project_page_templates_list",
    retrieve: "project_page_templates_retrieve",
    create: "project_page_templates_create",
    update: "project_page_templates_partial_update",
    delete: "project_page_templates_destroy",
  };

  /**
   * One page of `PageTemplate` rows. Use `iterate` to follow pages automatically.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<ProjectPageTemplateField, "all"> & keyof PageTemplate>(
    slug: string,
    project: string,
    params: ListProjectPageTemplatesParams & { fields: readonly F[] }
  ): Promise<Page<Pick<PageTemplate, F | "id">>>;
  /** One page of `PageTemplate` rows. Use `iterate` to follow pages automatically. */
  list(slug: string, project: string, params?: ListProjectPageTemplatesParams): Promise<Page<PageTemplate>>;
  list(slug: string, project: string, params?: ListProjectPageTemplatesParams): Promise<Page<PageTemplate>> {
    return this.doList({ slug, project_id: project }, params as Record<string, unknown>);
  }

  /** Every page template in the project, following pages automatically. */
  iterate<F extends Exclude<ProjectPageTemplateField, "all"> & keyof PageTemplate>(
    slug: string,
    project: string,
    params: Omit<ListProjectPageTemplatesParams, "offset" | "count"> & { fields: readonly F[] }
  ): AsyncGenerator<Pick<PageTemplate, F | "id">>;
  /** Every page template in the project, following pages automatically. */
  iterate(
    slug: string,
    project: string,
    params?: Omit<ListProjectPageTemplatesParams, "offset" | "count">
  ): AsyncGenerator<PageTemplate>;
  iterate(
    slug: string,
    project: string,
    params?: Omit<ListProjectPageTemplatesParams, "offset" | "count">
  ): AsyncGenerator<PageTemplate> {
    return this.doIterate({ slug, project_id: project }, params as Record<string, unknown>);
  }

  retrieve<F extends Exclude<ProjectPageTemplateField, "all"> & keyof PageTemplate>(
    slug: string,
    project: string,
    template: string,
    params: ProjectPageTemplateFieldsParams & { fields: readonly F[] }
  ): Promise<Pick<PageTemplate, F | "id">>;
  retrieve(
    slug: string,
    project: string,
    template: string,
    params?: ProjectPageTemplateFieldsParams
  ): Promise<PageTemplate>;
  retrieve(
    slug: string,
    project: string,
    template: string,
    params?: ProjectPageTemplateFieldsParams
  ): Promise<PageTemplate> {
    return this.doRetrieve({ slug, project_id: project, pk: template }, params as Record<string, unknown>);
  }

  /** The one page template with this name; throws if none or several match. */
  findByName(slug: string, project: string, name: string): Promise<PageTemplate> {
    return this.doFindOne({ name }, { slug, project_id: project });
  }

  create<F extends Exclude<ProjectPageTemplateField, "all"> & keyof PageTemplate>(
    slug: string,
    project: string,
    data: CreatePageTemplate,
    params: ProjectPageTemplateFieldsParams & { fields: readonly F[] }
  ): Promise<Pick<PageTemplate, F | "id">>;
  create(
    slug: string,
    project: string,
    data: CreatePageTemplate,
    params?: ProjectPageTemplateFieldsParams
  ): Promise<PageTemplate>;
  create(
    slug: string,
    project: string,
    data: CreatePageTemplate,
    params?: ProjectPageTemplateFieldsParams
  ): Promise<PageTemplate> {
    return this.doCreate(data, { slug, project_id: project }, params as Record<string, unknown>);
  }

  update<F extends Exclude<ProjectPageTemplateField, "all"> & keyof PageTemplate>(
    slug: string,
    project: string,
    template: string,
    data: UpdatePageTemplate,
    params: ProjectPageTemplateFieldsParams & { fields: readonly F[] }
  ): Promise<Pick<PageTemplate, F | "id">>;
  update(
    slug: string,
    project: string,
    template: string,
    data: UpdatePageTemplate,
    params?: ProjectPageTemplateFieldsParams
  ): Promise<PageTemplate>;
  update(
    slug: string,
    project: string,
    template: string,
    data: UpdatePageTemplate,
    params?: ProjectPageTemplateFieldsParams
  ): Promise<PageTemplate> {
    return this.doUpdate(data, { slug, project_id: project, pk: template }, params as Record<string, unknown>);
  }

  delete(slug: string, project: string, template: string): Promise<void> {
    return this.doDelete({ slug, project_id: project, pk: template });
  }
}
