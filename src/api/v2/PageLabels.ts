import { Page } from "../../models/v2/common";
import { PageLabel, UpdatePageLabel, CreatePageLabel } from "../../models/v2/PageLabel";
import { FIELDS, ORDER_BY } from "./generated/constants";
import { AnyOperationId, V2Resource } from "./kernel/resource";

export type PageLabelField = (typeof FIELDS)["page_labels_list"][number];
export type PageLabelOrderBy = (typeof ORDER_BY)["page_labels_list"][number];

export interface ListPageLabelsParams {
  fields?: readonly PageLabelField[];
  name?: string;
  search?: string;
  order_by?: PageLabelOrderBy;
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/** `listAttached` params. */
export interface ListAttachedPageLabelsParams {
  fields?: readonly PageLabelField[];
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

const PER_PAGE_PATH = "/workspaces/{slug}/pages/{page_id}/labels/";

/**
 * The wiki page label catalog **and** the per-page labels, in one class because they are
 * one catalog — the same shape as `ReleaseLabels`. `create` defines a label for the
 * workspace; `add`/`remove`/`listAttached` act on one page's labels.
 *
 * A fetched wiki page reaches only the per-page half through `page.labels`; the catalog
 * stays flat at `v2.workspaces.wiki.pages.labels.list(slug)`. Recorded in
 * `CATALOG_SIBLINGS` in `tests/unit/v2/loaded-navigation.test.ts`.
 *
 * Only wiki (workspace) pages carry labels in the API; project pages do not yet. Every
 * route answers 402 while the workspace's `PAGE_LABELS` feature is off.
 */
export class PageLabels extends V2Resource<PageLabel, CreatePageLabel, UpdatePageLabel> {
  protected path = "/workspaces/{slug}/pages/labels/";
  protected extraPaths = { add: PER_PAGE_PATH, remove: PER_PAGE_PATH, listAttached: PER_PAGE_PATH };
  protected operations: Record<string, AnyOperationId> = {
    list: "page_labels_list",
    retrieve: "page_labels_retrieve",
    create: "page_labels_create",
    update: "page_labels_partial_update",
    delete: "page_labels_destroy",
    listAttached: "workspace_pages_labels_list",
    // One operation, two verbs — see `CycleWorkItems.operations`.
    add: "workspace_pages_labels",
    remove: "workspace_pages_labels",
  };

  /**
   * One page of the workspace's page labels. Use `iterate` to follow pages automatically.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<PageLabelField, "all"> & keyof PageLabel>(
    slug: string,
    params: ListPageLabelsParams & { fields: readonly F[] }
  ): Promise<Page<Pick<PageLabel, F | "id">>>;
  /** One page of the workspace's page labels. Use `iterate` to follow pages automatically. */
  list(slug: string, params?: ListPageLabelsParams): Promise<Page<PageLabel>>;
  list(slug: string, params?: ListPageLabelsParams): Promise<Page<PageLabel>> {
    return this.doList({ slug }, params as Record<string, unknown>);
  }

  /** Every page label in the workspace, following pages automatically. */
  iterate<F extends Exclude<PageLabelField, "all"> & keyof PageLabel>(
    slug: string,
    params: Omit<ListPageLabelsParams, "offset" | "count"> & { fields: readonly F[] }
  ): AsyncGenerator<Pick<PageLabel, F | "id">>;
  /** Every page label in the workspace, following pages automatically. */
  iterate(slug: string, params?: Omit<ListPageLabelsParams, "offset" | "count">): AsyncGenerator<PageLabel>;
  iterate(slug: string, params?: Omit<ListPageLabelsParams, "offset" | "count">): AsyncGenerator<PageLabel> {
    return this.doIterate({ slug }, params as Record<string, unknown>);
  }

  retrieve<F extends Exclude<PageLabelField, "all"> & keyof PageLabel>(
    slug: string,
    label: string,
    params: { fields: readonly F[] }
  ): Promise<Pick<PageLabel, F | "id">>;
  retrieve(slug: string, label: string, params?: { fields?: readonly PageLabelField[] }): Promise<PageLabel>;
  retrieve(slug: string, label: string, params?: { fields?: readonly PageLabelField[] }): Promise<PageLabel> {
    return this.doRetrieve({ slug, pk: label }, params as Record<string, unknown>);
  }

  /** The one page label with this name (the server matches case-insensitively); throws if none or several match. */
  findByName(slug: string, name: string): Promise<PageLabel> {
    return this.doFindOne({ name }, { slug });
  }

  /** Define a label in the workspace catalog (workspace admins only; a duplicate name is a 409). To put one on a page, use `add`. */
  create<F extends Exclude<PageLabelField, "all"> & keyof PageLabel>(
    slug: string,
    data: CreatePageLabel,
    params: { fields: readonly F[] }
  ): Promise<Pick<PageLabel, F | "id">>;
  /** Define a label in the workspace catalog (workspace admins only; a duplicate name is a 409). To put one on a page, use `add`. */
  create(slug: string, data: CreatePageLabel, params?: { fields?: readonly PageLabelField[] }): Promise<PageLabel>;
  create(slug: string, data: CreatePageLabel, params?: { fields?: readonly PageLabelField[] }): Promise<PageLabel> {
    return this.doCreate(data, { slug }, params as Record<string, unknown>);
  }

  update<F extends Exclude<PageLabelField, "all"> & keyof PageLabel>(
    slug: string,
    label: string,
    data: UpdatePageLabel,
    params: { fields: readonly F[] }
  ): Promise<Pick<PageLabel, F | "id">>;
  update(
    slug: string,
    label: string,
    data: UpdatePageLabel,
    params?: { fields?: readonly PageLabelField[] }
  ): Promise<PageLabel>;
  update(
    slug: string,
    label: string,
    data: UpdatePageLabel,
    params?: { fields?: readonly PageLabelField[] }
  ): Promise<PageLabel> {
    return this.doUpdate(data, { slug, pk: label }, params as Record<string, unknown>);
  }

  delete(slug: string, label: string): Promise<void> {
    return this.doDelete({ slug, pk: label });
  }

  /**
   * One page of the labels on this wiki page.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  listAttached<F extends Exclude<PageLabelField, "all"> & keyof PageLabel>(
    slug: string,
    page: string,
    params: ListAttachedPageLabelsParams & { fields: readonly F[] }
  ): Promise<Page<Pick<PageLabel, F | "id">>>;
  /** One page of the labels on this wiki page. */
  listAttached(slug: string, page: string, params?: ListAttachedPageLabelsParams): Promise<Page<PageLabel>>;
  listAttached(slug: string, page: string, params?: ListAttachedPageLabelsParams): Promise<Page<PageLabel>> {
    return this.doListAt(
      this.urlFor("listAttached", { slug, page_id: page }),
      "listAttached",
      params as Record<string, unknown>
    );
  }

  /**
   * Put catalog labels on a page (1..100 ids); resolves to the ids requested, including ones
   * already on it. Only the page owner or a workspace admin may change labels (403); an
   * archived or locked page, or an id that is not a page label in this workspace, is a 400
   * and nothing is written.
   */
  add(slug: string, page: string, labelIds: readonly string[]): Promise<string[]> {
    return this.doBridge("add", labelIds, { slug, page_id: page });
  }

  /** Take labels off a page (1..100 ids); the catalog entries stay. Resolves to the ids actually removed. */
  remove(slug: string, page: string, labelIds: readonly string[]): Promise<string[]> {
    return this.doBridge("remove", labelIds, { slug, page_id: page });
  }
}
