import type { Page as WikiPage } from "../../../models/v2/Page";
import type { Loaded, Owned } from "../kernel/loaded";
import type { PageLabels } from "../PageLabels";

/** The path ids a child of a wiki page row needs, in URL order. Wiki pages are workspace-scoped, so there are two. */
export type WikiPageIds = [slug: string, page: string];

/** The parameter names behind {@link WikiPageIds}, in the same order. */
export const WIKI_PAGE_ID_NAMES = ["slug", "page"] as const;

/**
 * Everything a fetched wiki page can reach.
 *
 * `labels` is a catalog sibling, like `release.labels`: `PageLabels` holds both the
 * workspace-level catalog and the per-page routes, so a row binds `listAttached`/`add`/
 * `remove` while the catalog stays flat. It is recorded in `CATALOG_SIBLINGS`.
 */
export interface WikiPageNavigation {
  /**
   * PageLabels with this row's ids already supplied.
   *
   * `fields` is accepted here and does **not** narrow the return type: TypeScript erases a
   * method's type parameter when it infers through `Owned`'s conditional, so a navigated
   * call answers the full row. Call the resource flat for the narrowed one.
   */
  readonly labels: Owned<Pick<PageLabels, "listAttached" | "add" | "remove">, WikiPageIds>;
}

/** A fetched wiki page row that is also the place its labels live. */
export type LoadedWikiPageRow<TRow> = Loaded<TRow, WikiPageNavigation>;

export type LoadedWikiPage = LoadedWikiPageRow<WikiPage>;
