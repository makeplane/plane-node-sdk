/** `0` = Public, `1` = Private. Shared by wiki pages and collections. */
export type PageAccess = 0 | 1;

/** `type` filter accepted by the wiki pages list endpoints (project- and workspace-scoped). */
export type PageTypeFilter = "all" | "archived" | "private" | "public" | "shared";

/** A wiki page (api_v2) — golden schema name; consumers alias the import (`import { Page as WikiPage }`) to avoid clashing with `Page<T>`. */
export interface Page {
  id: string;
  access?: PageAccess;
  archived_at?: string | null;
  collection_id?: string | null;
  color?: string;
  created_at?: string;
  created_by_id?: string | null;
  description_html?: string;
  description_stripped?: string | null;
  external_id?: string | null;
  external_source?: string | null;
  is_global?: boolean;
  is_locked?: boolean;
  logo_props?: unknown;
  name?: string;
  owned_by_id?: string;
  parent_id?: string | null;
  sort_order?: number;
  view_props?: unknown;
}

/**
 * What a page create or update removed from the `description_html` it was sent: the tags and
 * attributes that pages don't allow. The rest was saved. It does not list markup that the page
 * editor has no block for, which is dropped as well.
 */
export interface RemovedMarkup {
  /** Each tag that was removed, and how many times. */
  tags: Record<string, number>;
  /** Each tag that lost attributes, and the names of those attributes. */
  attributes: Record<string, string[]>;
}

/**
 * The row a page create or update answers with — golden schema name. The API adds
 * `removed_markup` whatever `fields` says, and `fields` cannot name it. A server that does not
 * send it yet answers without the key.
 */
export interface PageWriteResponse extends Page {
  removed_markup?: RemovedMarkup;
}

/** POST body. `name` is required by the API. */
export interface CreatePage {
  name: string;
  access?: PageAccess;
  archived_at?: string | null;
  /** Which collection the page is filed in; omit for public pages (defaults to "General"), required for private ones. */
  collection_id?: string | null;
  color?: string;
  description_html?: string;
  external_id?: string | null;
  external_source?: string | null;
  is_locked?: boolean;
  logo_props?: unknown;
  parent_id?: string | null;
  sort_order?: number;
  view_props?: unknown;
}

/** PATCH body — every field optional. v2 has no PUT. */
export type UpdatePage = Partial<CreatePage>;
