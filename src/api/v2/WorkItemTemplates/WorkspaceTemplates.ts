import { Page } from "../../../models/v2/common";
import { WorkItemTemplate, UpdateWorkItemTemplate, CreateWorkItemTemplate } from "../../../models/v2/WorkItemTemplate";
import { FIELDS, ORDER_BY } from "../generated/constants";
import { AnyOperationId, V2Resource } from "../kernel/resource";

export type WorkspaceWorkItemTemplateField = (typeof FIELDS)["workspace_work_item_templates_list"][number];
export type WorkspaceWorkItemTemplateOrderBy = (typeof ORDER_BY)["workspace_work_item_templates_list"][number];

export interface ListWorkspaceWorkItemTemplatesParams {
  fields?: readonly WorkspaceWorkItemTemplateField[];
  is_published?: boolean;
  short_id?: string;
  /** `"all"` adds the templates of the projects you can see; omit for workspace templates only. */
  scope?: "all";
  search?: string;
  order_by?: WorkspaceWorkItemTemplateOrderBy;
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/** `?fields=` on a single-row read or write. */
export interface WorkspaceWorkItemTemplateFieldsParams {
  fields?: readonly WorkspaceWorkItemTemplateField[];
}

/** Workspace-scoped work-item templates; same row shape as `ProjectWorkItemTemplates` but no `use`. */
export class WorkspaceWorkItemTemplates extends V2Resource<
  WorkItemTemplate,
  CreateWorkItemTemplate,
  UpdateWorkItemTemplate
> {
  protected path = "/workspaces/{slug}/work-item-templates/";
  protected operations: Record<string, AnyOperationId> = {
    list: "workspace_work_item_templates_list",
    retrieve: "workspace_work_item_templates_retrieve",
    create: "workspace_work_item_templates_create",
    update: "workspace_work_item_templates_partial_update",
    delete: "workspace_work_item_templates_destroy",
  };

  /**
   * One page of `WorkItemTemplate` rows. Use `iterate` to follow pages automatically.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<WorkspaceWorkItemTemplateField, "all"> & keyof WorkItemTemplate>(
    slug: string,
    params: ListWorkspaceWorkItemTemplatesParams & { fields: readonly F[] }
  ): Promise<Page<Pick<WorkItemTemplate, F | "id">>>;
  /** One page of `WorkItemTemplate` rows. Use `iterate` to follow pages automatically. */
  list(slug: string, params?: ListWorkspaceWorkItemTemplatesParams): Promise<Page<WorkItemTemplate>>;
  list(slug: string, params?: ListWorkspaceWorkItemTemplatesParams): Promise<Page<WorkItemTemplate>> {
    return this.doList({ slug }, params as Record<string, unknown>);
  }

  /** Every workspace template, following pages automatically. */
  iterate<F extends Exclude<WorkspaceWorkItemTemplateField, "all"> & keyof WorkItemTemplate>(
    slug: string,
    params: Omit<ListWorkspaceWorkItemTemplatesParams, "offset" | "count"> & {
      fields: readonly F[];
    }
  ): AsyncGenerator<Pick<WorkItemTemplate, F | "id">>;
  /** Every workspace template, following pages automatically. */
  iterate(
    slug: string,
    params?: Omit<ListWorkspaceWorkItemTemplatesParams, "offset" | "count">
  ): AsyncGenerator<WorkItemTemplate>;
  iterate(
    slug: string,
    params?: Omit<ListWorkspaceWorkItemTemplatesParams, "offset" | "count">
  ): AsyncGenerator<WorkItemTemplate> {
    return this.doIterate({ slug }, params as Record<string, unknown>);
  }

  retrieve<F extends Exclude<WorkspaceWorkItemTemplateField, "all"> & keyof WorkItemTemplate>(
    slug: string,
    template: string,
    params: { fields: readonly F[] }
  ): Promise<Pick<WorkItemTemplate, F | "id">>;
  retrieve(slug: string, template: string, params?: WorkspaceWorkItemTemplateFieldsParams): Promise<WorkItemTemplate>;
  retrieve(slug: string, template: string, params?: WorkspaceWorkItemTemplateFieldsParams): Promise<WorkItemTemplate> {
    return this.doRetrieve({ slug, pk: template }, params as Record<string, unknown>);
  }

  create<F extends Exclude<WorkspaceWorkItemTemplateField, "all"> & keyof WorkItemTemplate>(
    slug: string,
    data: CreateWorkItemTemplate,
    params: WorkspaceWorkItemTemplateFieldsParams & { fields: readonly F[] }
  ): Promise<Pick<WorkItemTemplate, F | "id">>;
  create(
    slug: string,
    data: CreateWorkItemTemplate,
    params?: WorkspaceWorkItemTemplateFieldsParams
  ): Promise<WorkItemTemplate>;
  create(
    slug: string,
    data: CreateWorkItemTemplate,
    params?: WorkspaceWorkItemTemplateFieldsParams
  ): Promise<WorkItemTemplate> {
    return this.doCreate(data, { slug }, params as Record<string, unknown>);
  }

  update<F extends Exclude<WorkspaceWorkItemTemplateField, "all"> & keyof WorkItemTemplate>(
    slug: string,
    template: string,
    data: UpdateWorkItemTemplate,
    params: WorkspaceWorkItemTemplateFieldsParams & { fields: readonly F[] }
  ): Promise<Pick<WorkItemTemplate, F | "id">>;
  update(
    slug: string,
    template: string,
    data: UpdateWorkItemTemplate,
    params?: WorkspaceWorkItemTemplateFieldsParams
  ): Promise<WorkItemTemplate>;
  update(
    slug: string,
    template: string,
    data: UpdateWorkItemTemplate,
    params?: WorkspaceWorkItemTemplateFieldsParams
  ): Promise<WorkItemTemplate> {
    return this.doUpdate(data, { slug, pk: template }, params as Record<string, unknown>);
  }

  delete(slug: string, template: string): Promise<void> {
    return this.doDelete({ slug, pk: template });
  }
}
