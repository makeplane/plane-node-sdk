import { Page } from "../../models/v2/common";
import { Project } from "../../models/v2/Project";
import {
  CreateProjectTemplate,
  ProjectTemplate,
  ProjectTemplateUseRequest,
  UpdateProjectTemplate,
} from "../../models/v2/ProjectTemplate";
import { EXPAND, FIELDS, ORDER_BY } from "./generated/constants";
import { AnyOperationId, V2Resource } from "./kernel/resource";
import { LoadedProject, LoadedProjectRow } from "./loaded/Project";
import { Projects } from "./Projects";

export type ProjectTemplateField = (typeof FIELDS)["project_templates_list"][number];
export type ProjectTemplateOrderBy = (typeof ORDER_BY)["project_templates_list"][number];
/** The project `use` answers with has its own, larger field set than the template row. */
export type ProjectTemplateUseField = (typeof FIELDS)["project_templates_use"][number];
export type ProjectTemplateUseExpand = (typeof EXPAND)["project_templates_use"][number];

export interface ListProjectTemplatesParams {
  fields?: readonly ProjectTemplateField[];
  category_id?: string;
  category_id__in?: readonly string[];
  is_published?: boolean;
  is_verified?: boolean;
  name?: string;
  short_id?: string;
  search?: string;
  order_by?: ProjectTemplateOrderBy;
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/** `?fields=` on a single-row read or write. */
export interface ProjectTemplateFieldsParams {
  fields?: readonly ProjectTemplateField[];
}

/** `?fields=`/`?expand=` on the project `use` creates. */
export interface ProjectTemplateUseParams {
  fields?: readonly ProjectTemplateUseField[];
  expand?: readonly ProjectTemplateUseExpand[];
}

/**
 * Project templates — CRUD, `copy` a published one into the workspace, and `use` one to create a project.
 *
 * Reached flat — `v2.workspaces.projectTemplates.list(slug)` — or from a fetched workspace:
 * `workspace.projectTemplates.list()`.
 */
export class ProjectTemplates extends V2Resource<ProjectTemplate, CreateProjectTemplate, UpdateProjectTemplate> {
  protected path = "/workspaces/{slug}/project-templates/";
  protected operations: Record<string, AnyOperationId> = {
    list: "project_templates_list",
    retrieve: "project_templates_retrieve",
    create: "project_templates_create",
    update: "project_templates_partial_update",
    delete: "project_templates_destroy",
    copy: "project_templates_copy",
    use: "project_templates_use",
  };

  /**
   * One page of `ProjectTemplate` rows. Use `iterate` to follow pages automatically.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<ProjectTemplateField, "all"> & keyof ProjectTemplate>(
    slug: string,
    params: ListProjectTemplatesParams & { fields: readonly F[] }
  ): Promise<Page<Pick<ProjectTemplate, F | "id">>>;
  /** One page of `ProjectTemplate` rows. Use `iterate` to follow pages automatically. */
  list(slug: string, params?: ListProjectTemplatesParams): Promise<Page<ProjectTemplate>>;
  list(slug: string, params?: ListProjectTemplatesParams): Promise<Page<ProjectTemplate>> {
    return this.doList({ slug }, params as Record<string, unknown>);
  }

  /** Every project template in the workspace, following pages automatically. */
  iterate<F extends Exclude<ProjectTemplateField, "all"> & keyof ProjectTemplate>(
    slug: string,
    params: Omit<ListProjectTemplatesParams, "offset" | "count"> & { fields: readonly F[] }
  ): AsyncGenerator<Pick<ProjectTemplate, F | "id">>;
  /** Every project template in the workspace, following pages automatically. */
  iterate(slug: string, params?: Omit<ListProjectTemplatesParams, "offset" | "count">): AsyncGenerator<ProjectTemplate>;
  iterate(
    slug: string,
    params?: Omit<ListProjectTemplatesParams, "offset" | "count">
  ): AsyncGenerator<ProjectTemplate> {
    return this.doIterate({ slug }, params as Record<string, unknown>);
  }

  retrieve<F extends Exclude<ProjectTemplateField, "all"> & keyof ProjectTemplate>(
    slug: string,
    template: string,
    params: ProjectTemplateFieldsParams & { fields: readonly F[] }
  ): Promise<Pick<ProjectTemplate, F | "id">>;
  retrieve(slug: string, template: string, params?: ProjectTemplateFieldsParams): Promise<ProjectTemplate>;
  retrieve(slug: string, template: string, params?: ProjectTemplateFieldsParams): Promise<ProjectTemplate> {
    return this.doRetrieve({ slug, pk: template }, params as Record<string, unknown>);
  }

  /** The one project template with this name; throws if none or several match. */
  findByName(slug: string, name: string): Promise<ProjectTemplate> {
    return this.doFindOne({ name }, { slug });
  }

  create<F extends Exclude<ProjectTemplateField, "all"> & keyof ProjectTemplate>(
    slug: string,
    data: CreateProjectTemplate,
    params: ProjectTemplateFieldsParams & { fields: readonly F[] }
  ): Promise<Pick<ProjectTemplate, F | "id">>;
  create(slug: string, data: CreateProjectTemplate, params?: ProjectTemplateFieldsParams): Promise<ProjectTemplate>;
  create(slug: string, data: CreateProjectTemplate, params?: ProjectTemplateFieldsParams): Promise<ProjectTemplate> {
    return this.doCreate(data, { slug }, params as Record<string, unknown>);
  }

  /** Leaving a state out of `template_data.states` also removes it from the template's workflows and default state; `dropped_state_refs` on the answer counts those changes. */
  update<F extends Exclude<ProjectTemplateField, "all"> & keyof ProjectTemplate>(
    slug: string,
    template: string,
    data: UpdateProjectTemplate,
    params: ProjectTemplateFieldsParams & { fields: readonly F[] }
  ): Promise<Pick<ProjectTemplate, F | "id">>;
  /** Leaving a state out of `template_data.states` also removes it from the template's workflows and default state; `dropped_state_refs` on the answer counts those changes. */
  update(
    slug: string,
    template: string,
    data: UpdateProjectTemplate,
    params?: ProjectTemplateFieldsParams
  ): Promise<ProjectTemplate>;
  update(
    slug: string,
    template: string,
    data: UpdateProjectTemplate,
    params?: ProjectTemplateFieldsParams
  ): Promise<ProjectTemplate> {
    return this.doUpdate(data, { slug, pk: template }, params as Record<string, unknown>);
  }

  delete(slug: string, template: string): Promise<void> {
    return this.doDelete({ slug, pk: template });
  }

  /** Copy a published project template into this workspace. */
  copy<F extends Exclude<ProjectTemplateField, "all"> & keyof ProjectTemplate>(
    slug: string,
    template: string,
    params: ProjectTemplateFieldsParams & { fields: readonly F[] }
  ): Promise<Pick<ProjectTemplate, F | "id">>;
  /** Copy a published project template into this workspace. */
  copy(slug: string, template: string, params?: ProjectTemplateFieldsParams): Promise<ProjectTemplate>;
  copy(slug: string, template: string, params?: ProjectTemplateFieldsParams): Promise<ProjectTemplate> {
    return this.doCustomAction<ProjectTemplate>("copy", {
      pathParams: { slug },
      data: { template_id: template },
      params: params as Record<string, unknown>,
      onCollection: true,
    });
  }

  /** Create a project from this template. Its labels, estimates, work item types, modules and work items are filled in by a background job, so they can appear a little later. */
  use<F extends Exclude<ProjectTemplateUseField, "all"> & keyof Project>(
    slug: string,
    template: string,
    data: ProjectTemplateUseRequest,
    params: ProjectTemplateUseParams & { fields: readonly F[] }
  ): Promise<LoadedProjectRow<Pick<Project, F | "id">>>;
  /** Create a project from this template. Its labels, estimates, work item types, modules and work items are filled in by a background job, so they can appear a little later. */
  use(
    slug: string,
    template: string,
    data: ProjectTemplateUseRequest,
    params?: ProjectTemplateUseParams
  ): Promise<LoadedProject>;
  async use(
    slug: string,
    template: string,
    data: ProjectTemplateUseRequest,
    params?: ProjectTemplateUseParams
  ): Promise<LoadedProject> {
    const row = await this.doCustomAction<Project>("use", {
      pathParams: { slug },
      pk: template,
      data,
      params: params as Record<string, unknown>,
    });
    // The new project is navigable like one that `projects.create` answers. `load` is protected, hence the brackets.
    return new Projects(this.transport)["load"](row, [slug], params?.fields);
  }
}
