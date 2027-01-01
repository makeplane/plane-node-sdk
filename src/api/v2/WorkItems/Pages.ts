import { Page } from "../../../models/v2/common";
import { WorkItemPage, CreateWorkItemPage } from "../../../models/v2/WorkItemPage";
import { EXPAND, FIELDS, ORDER_BY } from "../generated/constants";
import { AnyOperationId, V2Resource } from "../kernel/resource";

export type WorkItemPageField = (typeof FIELDS)["work_item_pages_list"][number];
export type WorkItemPageOrderBy = (typeof ORDER_BY)["work_item_pages_list"][number];
export type WorkItemPageExpand = (typeof EXPAND)["work_item_pages_list"][number];

export interface ListWorkItemPagesParams {
  fields?: readonly WorkItemPageField[];
  expand?: readonly WorkItemPageExpand[];
  page_id?: string;
  order_by?: WorkItemPageOrderBy;
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/** `?fields=`/`?expand=` on a single-row read or write. */
export interface WorkItemPageShapeParams {
  fields?: readonly WorkItemPageField[];
  expand?: readonly WorkItemPageExpand[];
}

/**
 * The pages linked to a work item.
 *
 * A row is the **link**, not the page: `retrieve` and `delete` take the link's own `id`, and
 * the page is `page_id` (or the whole page with `expand: ["page"]`).
 */
export class WorkItemPages extends V2Resource<WorkItemPage, CreateWorkItemPage, never> {
  protected path = "/workspaces/{slug}/projects/{project_id}/work-items/{work_item_id}/pages/";
  protected operations: Record<string, AnyOperationId> = {
    list: "work_item_pages_list",
    retrieve: "work_item_pages_retrieve",
    create: "work_item_pages_create",
    delete: "work_item_pages_destroy",
  };

  /**
   * One page of `WorkItemPage` links. Use `iterate` to follow pages automatically.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<WorkItemPageField, "all"> & keyof WorkItemPage>(
    slug: string,
    project: string,
    workItem: string,
    params: ListWorkItemPagesParams & { fields: readonly F[] }
  ): Promise<Page<Pick<WorkItemPage, F | "id">>>;
  /** One page of `WorkItemPage` links. Use `iterate` to follow pages automatically. */
  list(slug: string, project: string, workItem: string, params?: ListWorkItemPagesParams): Promise<Page<WorkItemPage>>;
  list(slug: string, project: string, workItem: string, params?: ListWorkItemPagesParams): Promise<Page<WorkItemPage>> {
    return this.doList({ slug, project_id: project, work_item_id: workItem }, params as Record<string, unknown>);
  }

  /** Every page link on the work item, following pages automatically. */
  iterate<F extends Exclude<WorkItemPageField, "all"> & keyof WorkItemPage>(
    slug: string,
    project: string,
    workItem: string,
    params: Omit<ListWorkItemPagesParams, "offset" | "count"> & { fields: readonly F[] }
  ): AsyncGenerator<Pick<WorkItemPage, F | "id">>;
  /** Every page link on the work item, following pages automatically. */
  iterate(
    slug: string,
    project: string,
    workItem: string,
    params?: Omit<ListWorkItemPagesParams, "offset" | "count">
  ): AsyncGenerator<WorkItemPage>;
  iterate(
    slug: string,
    project: string,
    workItem: string,
    params?: Omit<ListWorkItemPagesParams, "offset" | "count">
  ): AsyncGenerator<WorkItemPage> {
    return this.doIterate({ slug, project_id: project, work_item_id: workItem }, params as Record<string, unknown>);
  }

  retrieve<F extends Exclude<WorkItemPageField, "all"> & keyof WorkItemPage>(
    slug: string,
    project: string,
    workItem: string,
    link: string,
    params: WorkItemPageShapeParams & { fields: readonly F[] }
  ): Promise<Pick<WorkItemPage, F | "id">>;
  retrieve(
    slug: string,
    project: string,
    workItem: string,
    link: string,
    params?: WorkItemPageShapeParams
  ): Promise<WorkItemPage>;
  retrieve(
    slug: string,
    project: string,
    workItem: string,
    link: string,
    params?: WorkItemPageShapeParams
  ): Promise<WorkItemPage> {
    return this.doRetrieve(
      { slug, project_id: project, work_item_id: workItem, pk: link },
      params as Record<string, unknown>
    );
  }

  /** Link a page that already exists to the work item. */
  create<F extends Exclude<WorkItemPageField, "all"> & keyof WorkItemPage>(
    slug: string,
    project: string,
    workItem: string,
    data: CreateWorkItemPage,
    params: WorkItemPageShapeParams & { fields: readonly F[] }
  ): Promise<Pick<WorkItemPage, F | "id">>;
  /** Link a page that already exists to the work item. */
  create(
    slug: string,
    project: string,
    workItem: string,
    data: CreateWorkItemPage,
    params?: WorkItemPageShapeParams
  ): Promise<WorkItemPage>;
  create(
    slug: string,
    project: string,
    workItem: string,
    data: CreateWorkItemPage,
    params?: WorkItemPageShapeParams
  ): Promise<WorkItemPage> {
    return this.doCreate(
      data,
      { slug, project_id: project, work_item_id: workItem },
      params as Record<string, unknown>
    );
  }

  /** Remove the link. The page itself stays. */
  delete(slug: string, project: string, workItem: string, link: string): Promise<void> {
    return this.doDelete({ slug, project_id: project, work_item_id: workItem, pk: link });
  }
}
