import {
  AttachedCollectionPage,
  CollectionPage,
  CollectionPageSearch,
  UpdateCollectionPage,
} from "../../../models/v2/Collection";
import { Page } from "../../../models/v2/common";
import { EXPAND, FIELDS } from "../generated/constants";
import { AnyOperationId, V2Resource } from "../kernel/resource";

export type AttachedCollectionPageField = (typeof FIELDS)["collections_pages_list"][number];
export type AttachedCollectionPageExpand = (typeof EXPAND)["collections_pages_list"][number];
export type CollectionPageField = (typeof FIELDS)["collections_pages_update"][number];
export type CollectionPageSearchField = (typeof FIELDS)["collections_pages_search"][number];

export interface ListCollectionPagesParams {
  /** `["page_summary"]` answers the short form of each page instead of the whole row. */
  fields?: readonly AttachedCollectionPageField[];
  expand?: readonly AttachedCollectionPageExpand[];
  /** One level of the page tree: the top one, or the sub-pages of `parent_id`. Pages by `offset` only. */
  branch?: boolean;
  parent_id?: string;
  search?: string;
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/** Page membership of a collection, reached flat as `v2.workspaces.wiki.collections.pages.add(slug, collection, ids)`, or from a fetched collection as `collection.pages.add(ids)` — `list`, `add`/`remove` by page id, `update` to move one, plus `search`. */
export class CollectionPages extends V2Resource<AttachedCollectionPage, never, never> {
  protected path = "/workspaces/{slug}/collections/{collection_id}/pages/";
  protected extraPaths = {
    // A sibling route, not this collection's own: `urlFor` picks it for `search` and the
    // sweeps read the same template rather than a module-level constant only this file saw.
    search: "/workspaces/{slug}/collections/{collection_id}/pages-search/",
    update: "/workspaces/{slug}/collections/{collection_id}/pages/{page_id}/",
  };
  protected operations: Record<string, AnyOperationId> = {
    list: "collections_pages_list",
    update: "collections_pages_update",
    search: "collections_pages_search",
    // One operation, two verbs — see `CycleWorkItems.operations`.
    add: "collections_pages",
    remove: "collections_pages",
    addWithMemberships: "collections_pages",
    removeMemberships: "collections_pages",
  };

  /**
   * One page of the collection's pages; ones the caller cannot see are left out. Use `iterate` to
   * follow pages automatically.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<AttachedCollectionPageField, "all"> & keyof AttachedCollectionPage>(
    slug: string,
    collection: string,
    params: ListCollectionPagesParams & { fields: readonly F[] }
  ): Promise<Page<Pick<AttachedCollectionPage, F | "id">>>;
  /**
   * One page of the collection's pages; ones the caller cannot see are left out. Use `iterate` to
   * follow pages automatically.
   */
  list(slug: string, collection: string, params?: ListCollectionPagesParams): Promise<Page<AttachedCollectionPage>>;
  list(slug: string, collection: string, params?: ListCollectionPagesParams): Promise<Page<AttachedCollectionPage>> {
    return this.doList({ slug, collection_id: collection }, params as Record<string, unknown>);
  }

  /** Every page in the collection, following pages automatically. */
  iterate<F extends Exclude<AttachedCollectionPageField, "all"> & keyof AttachedCollectionPage>(
    slug: string,
    collection: string,
    params: Omit<ListCollectionPagesParams, "offset" | "count"> & { fields: readonly F[] }
  ): AsyncGenerator<Pick<AttachedCollectionPage, F | "id">>;
  /** Every page in the collection, following pages automatically. */
  iterate(
    slug: string,
    collection: string,
    params?: Omit<ListCollectionPagesParams, "offset" | "count">
  ): AsyncGenerator<AttachedCollectionPage>;
  iterate(
    slug: string,
    collection: string,
    params?: Omit<ListCollectionPagesParams, "offset" | "count">
  ): AsyncGenerator<AttachedCollectionPage> {
    return this.doIterate({ slug, collection_id: collection }, params as Record<string, unknown>);
  }

  /**
   * Move a page to another collection, or to another place in this one. This can change who sees it:
   * a private page moved to a public collection becomes public, with its sub-pages.
   */
  update<F extends Exclude<CollectionPageField, "all"> & keyof CollectionPage>(
    slug: string,
    collection: string,
    page: string,
    data: UpdateCollectionPage,
    params: { fields: readonly F[] }
  ): Promise<Pick<CollectionPage, F | "id">>;
  /**
   * Move a page to another collection, or to another place in this one. This can change who sees it:
   * a private page moved to a public collection becomes public, with its sub-pages.
   */
  update(
    slug: string,
    collection: string,
    page: string,
    data: UpdateCollectionPage,
    params?: { fields?: readonly CollectionPageField[] }
  ): Promise<CollectionPage>;
  update(
    slug: string,
    collection: string,
    page: string,
    data: UpdateCollectionPage,
    params?: { fields?: readonly CollectionPageField[] }
  ): Promise<CollectionPage> {
    const ids = { slug, collection_id: collection, page_id: page };
    return this.doUpdateSingleton<CollectionPage>(data, ids, "update", params as Record<string, unknown>);
  }

  /** Move pages into the collection (1..100 ids); resolves to their ids, the ones that were already in it included. */
  add(slug: string, collection: string, pageIds: readonly string[]): Promise<string[]> {
    return this.doBridge("add", pageIds, { slug, collection_id: collection });
  }

  /** Take pages out of the collection (1..100 ids); resolves to the ids actually removed. */
  remove(slug: string, collection: string, pageIds: readonly string[]): Promise<string[]> {
    return this.doBridge("remove", pageIds, { slug, collection_id: collection });
  }

  /**
   * `add`, answering the link rows too. A link's `id` is what `removeMemberships` takes. `options` takes pages out in
   * the same step, by page id (`remove`) or by link id (`removeMemberships`). A page id that does not exist, or that
   * you can't see, is skipped and the rest still happens, so compare `added` and `removed` with what you sent.
   */
  async addWithMemberships(
    slug: string,
    collection: string,
    pageIds: readonly string[],
    options: { remove?: readonly string[]; removeMemberships?: readonly string[] } = {}
  ): Promise<{ added: string[]; removed: string[]; memberships: CollectionPage[] }> {
    const { remove, removeMemberships } = options;
    this.checkBridge("add", pageIds);
    if (remove) this.checkBridge("remove", remove);
    if (removeMemberships) this.checkBridge("remove", removeMemberships);
    return this.doCustomAction("addWithMemberships", {
      pathParams: { slug, collection_id: collection },
      data: { add: pageIds, remove, remove_membership_ids: removeMemberships, include_memberships: true },
    });
  }

  /**
   * Take pages out by the id of their link to the collection (1..100 ids) — a page's `page_collection_id`. Resolves to
   * the ids of the pages removed. An id that is not in this collection is a 404, and nothing is removed.
   */
  async removeMemberships(slug: string, collection: string, membershipIds: readonly string[]): Promise<string[]> {
    this.checkBridge("remove", membershipIds);
    const response = await this.doCustomAction<{ removed: string[] }>("removeMemberships", {
      pathParams: { slug, collection_id: collection },
      data: { remove_membership_ids: membershipIds },
    });
    return response.removed;
  }

  /** Pages that can be added to the collection; raw array, no pagination. */
  search<F extends Exclude<CollectionPageSearchField, "all"> & keyof CollectionPageSearch>(
    slug: string,
    collection: string,
    params: { fields?: readonly CollectionPageSearchField[]; search?: string } & { fields: readonly F[] }
  ): Promise<Pick<CollectionPageSearch, F | "id">[]>;
  /** Pages that can be added to the collection; raw array, no pagination. */
  search(
    slug: string,
    collection: string,
    params?: { fields?: readonly CollectionPageSearchField[]; search?: string }
  ): Promise<CollectionPageSearch[]>;
  search(
    slug: string,
    collection: string,
    params?: { fields?: readonly CollectionPageSearchField[]; search?: string }
  ): Promise<CollectionPageSearch[]> {
    return this.doCustomAction<CollectionPageSearch[]>("search", {
      method: "GET",
      pathParams: { slug, collection_id: collection },
      params: params as Record<string, unknown>,
    });
  }
}
