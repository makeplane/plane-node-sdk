import { MultipleMatchesFoundError, NoMatchFoundError } from "../../errors/PlaneApiError";
import { Page } from "../../models/v2/common";
import { Page as WikiPage, UpdatePage, CreatePage } from "../../models/v2/Page";
import { LoadedMeta, LoadsNavigableRows, NavigationFactories, owned } from "./kernel/loaded";
import { AnyOperationId } from "./kernel/resource";
import { V2Transport } from "./kernel/transport";
import { WIKI_PAGE_ID_NAMES, LoadedWikiPage, LoadedWikiPageRow, WikiPageNavigation } from "./loaded/WikiPage";
import { PageLabels } from "./PageLabels";
import { ListWikiPagesParams, WikiPageExpand, WikiPageField, WikiPageShapeParams } from "./Pages";

/**
 * Workspace-scoped wiki pages (`is_global=true`) — distinct from `ProjectPages`, reusing its param/field types.
 *
 * Every row-returning method answers a {@link LoadedWikiPage}, which reaches the page's
 * labels as `page.labels.add([...])`. The page label catalog is `v2.workspaces.wiki.pages.labels`.
 */
export class WikiPages extends LoadsNavigableRows<WikiPage, CreatePage, UpdatePage, WikiPageNavigation> {
  protected path = "/workspaces/{slug}/pages/";
  protected operations: Record<string, AnyOperationId> = {
    list: "workspace_pages_list",
    retrieve: "workspace_pages_retrieve",
    create: "workspace_pages_create",
    createWithStatus: "workspace_pages_create",
    update: "workspace_pages_partial_update",
    delete: "workspace_pages_destroy",
    archive: "workspace_pages_archive",
    unarchive: "workspace_pages_unarchive",
  };
  protected loadedIdNames = WIKI_PAGE_ID_NAMES;

  /** Page label catalog plus `listAttached`/`add`/`remove` on one page — see {@link PageLabels}. */
  public labels: PageLabels;

  constructor(transport: V2Transport) {
    super(transport);
    this.labels = new PageLabels(transport);
  }

  protected navigationOf(meta: LoadedMeta): NavigationFactories<WikiPageNavigation> {
    const ids = meta.ids as [string, string];
    return { labels: () => owned(this.labels, ids, meta.idNames) };
  }

  /**
   * One page of `WikiPage` rows. Use `iterate` to follow pages automatically.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<WikiPageField, "all"> & keyof WikiPage>(
    slug: string,
    params: ListWikiPagesParams & { fields: readonly F[] }
  ): Promise<Page<LoadedWikiPageRow<Pick<WikiPage, F | "id">>>>;
  /** One page of `WikiPage` rows. Use `iterate` to follow pages automatically. */
  list(slug: string, params?: ListWikiPagesParams): Promise<Page<LoadedWikiPage>>;
  async list(slug: string, params?: ListWikiPagesParams): Promise<Page<LoadedWikiPage>> {
    const page = await this.doList({ slug }, params as Record<string, unknown>);
    return this.loadPage(page, [slug], params?.fields);
  }

  /** Every global page in the workspace, following pages automatically. */
  iterate<F extends Exclude<WikiPageField, "all"> & keyof WikiPage>(
    slug: string,
    params: Omit<ListWikiPagesParams, "offset" | "count"> & { fields: readonly F[] }
  ): AsyncGenerator<LoadedWikiPageRow<Pick<WikiPage, F | "id">>>;
  /** Every global page in the workspace, following pages automatically. */
  iterate(slug: string, params?: Omit<ListWikiPagesParams, "offset" | "count">): AsyncGenerator<LoadedWikiPage>;
  iterate(slug: string, params?: Omit<ListWikiPagesParams, "offset" | "count">): AsyncGenerator<LoadedWikiPage> {
    return this.loadIterate(this.doIterate({ slug }, params as Record<string, unknown>), [slug], params?.fields);
  }

  retrieve<F extends Exclude<WikiPageField, "all"> & keyof WikiPage>(
    slug: string,
    page: string,
    params: { fields: readonly F[]; expand?: readonly WikiPageExpand[] }
  ): Promise<LoadedWikiPageRow<Pick<WikiPage, F | "id">>>;
  retrieve(slug: string, page: string, params?: WikiPageShapeParams): Promise<LoadedWikiPage>;
  async retrieve(slug: string, page: string, params?: WikiPageShapeParams): Promise<LoadedWikiPage> {
    const row = await this.doRetrieve({ slug, pk: page }, params as Record<string, unknown>);
    return this.load(row, [slug], params?.fields);
  }

  /** The one wiki page with this name; throws if none or several match (filters client-side — see `ProjectPages.findByName`). */
  async findByName(slug: string, name: string): Promise<LoadedWikiPage> {
    const matches: LoadedWikiPage[] = [];
    for await (const row of this.iterate(slug)) {
      if (row.name === name) matches.push(row);
    }
    if (matches.length === 0) {
      throw new NoMatchFoundError(`No ${this.constructor.name} matched name=${JSON.stringify(name)}.`);
    }
    if (matches.length > 1) {
      throw new MultipleMatchesFoundError(
        `Multiple rows matched name=${JSON.stringify(name)}; use the id instead, or list to see every match.`
      );
    }
    return matches[0];
  }

  /**
   * Omitting `collection_id` lands **public** pages in the default ("General") collection; **private** pages need one
   * explicitly. A sub-page takes `parent_id` instead and goes where its parent is; sending both is a 400.
   */
  create<F extends Exclude<WikiPageField, "all"> & keyof WikiPage>(
    slug: string,
    data: CreatePage,
    params: WikiPageShapeParams & { fields: readonly F[] }
  ): Promise<LoadedWikiPageRow<Pick<WikiPage, F | "id">>>;
  /**
   * Omitting `collection_id` lands **public** pages in the default ("General") collection; **private** pages need one
   * explicitly. A sub-page takes `parent_id` instead and goes where its parent is; sending both is a 400.
   */
  create(slug: string, data: CreatePage, params?: WikiPageShapeParams): Promise<LoadedWikiPage>;
  async create(slug: string, data: CreatePage, params?: WikiPageShapeParams): Promise<LoadedWikiPage> {
    const row = await this.doCreate(data, { slug }, params as Record<string, unknown>);
    return this.load(row, [slug], params?.fields);
  }

  /**
   * `create`, with the HTTP status beside the page. It matters for a sub-page (`parent_id`): `201` means the parent
   * already links to it, `202` means the page exists and the link will appear in the parent a little later.
   */
  createWithStatus<F extends Exclude<WikiPageField, "all"> & keyof WikiPage>(
    slug: string,
    data: CreatePage,
    params: WikiPageShapeParams & { fields: readonly F[] }
  ): Promise<{ page: LoadedWikiPageRow<Pick<WikiPage, F | "id">>; status: number }>;
  /**
   * `create`, with the HTTP status beside the page. It matters for a sub-page (`parent_id`): `201` means the parent
   * already links to it, `202` means the page exists and the link will appear in the parent a little later.
   */
  createWithStatus(
    slug: string,
    data: CreatePage,
    params?: WikiPageShapeParams
  ): Promise<{ page: LoadedWikiPage; status: number }>;
  async createWithStatus(
    slug: string,
    data: CreatePage,
    params?: WikiPageShapeParams
  ): Promise<{ page: LoadedWikiPage; status: number }> {
    const response = await this.transport.requestWithStatus<WikiPage>(
      "POST",
      this.collectionUrl({ slug }, "createWithStatus"),
      { params: this.query(params as Record<string, unknown>, "createWithStatus"), data }
    );
    return { page: this.load(response.data, [slug], params?.fields), status: response.status };
  }

  update<F extends Exclude<WikiPageField, "all"> & keyof WikiPage>(
    slug: string,
    page: string,
    data: UpdatePage,
    params: WikiPageShapeParams & { fields: readonly F[] }
  ): Promise<LoadedWikiPageRow<Pick<WikiPage, F | "id">>>;
  update(slug: string, page: string, data: UpdatePage, params?: WikiPageShapeParams): Promise<LoadedWikiPage>;
  async update(slug: string, page: string, data: UpdatePage, params?: WikiPageShapeParams): Promise<LoadedWikiPage> {
    const row = await this.doUpdate(data, { slug, pk: page }, params as Record<string, unknown>);
    return this.load(row, [slug], params?.fields);
  }

  delete(slug: string, page: string): Promise<void> {
    return this.doDelete({ slug, pk: page });
  }

  /** Archive a page and its sub-pages; it is also unpublished. Archiving it again changes nothing. `204` — no response body. */
  archive(slug: string, page: string): Promise<void> {
    return this.doVoidAction("archive", { slug, pk: page });
  }

  /** Restore an archived page and its sub-pages; an archived parent must be restored first (400 otherwise). `204` — no response body. */
  unarchive(slug: string, page: string): Promise<void> {
    return this.doVoidAction("unarchive", { slug, pk: page });
  }
}
