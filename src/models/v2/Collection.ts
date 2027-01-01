import { UserLite } from "./Expanded";
import { Page, PageAccess } from "./Page";

/** A wiki collection (api_v2). Golden's operation ids for base CRUD are `pages_*`, not `collections_*`; every field except `id` is optional. */
export interface Collection {
  id: string;
  access?: PageAccess;
  created_at?: string;
  created_by_id?: string | null;
  is_default?: boolean;
  is_global?: boolean;
  logo_props?: unknown;
  name?: string;
  /** You get this only if you send `expand=owned_by`. */
  owned_by?: UserLite | null;
  owned_by_id?: string;
  page_ids?: string[];
  sort_order?: number;
  updated_at?: string;
  updated_by_id?: string | null;
}

/** POST body. No field is required by the golden. */
export interface CreateCollection {
  access?: PageAccess;
  /** @deprecated Read-only: the API no longer takes it. */
  is_default?: boolean;
  /** @deprecated Read-only: the API no longer takes it. */
  is_global?: boolean;
  logo_props?: unknown;
  name?: string;
  sort_order?: number;
}

/** PATCH body — every field optional. v2 has no PUT. */
export type UpdateCollection = Partial<CreateCollection>;

/** `0` = View, `1` = Comment, `2` = Edit. */
export type CollectionMemberAccess = 0 | 1 | 2;

export type CollectionMemberSource = "manual" | "group_sync";

/** Sparse collection membership row — member_id + access level. Every field except `id` is optional. */
export interface CollectionMember {
  id: string;
  access?: CollectionMemberAccess;
  collection_id?: string;
  created_at?: string;
  created_by_id?: string | null;
  /** You get this only if you send `expand=member`. */
  member?: UserLite | null;
  member_id?: string;
  source?: CollectionMemberSource;
  updated_at?: string;
  updated_by_id?: string | null;
}

/** One `CollectionMembers.add` entry — `member_id` plus optional access level (defaults to `0`, View). */
export interface CollectionMemberAddItem {
  member_id: string;
  access?: CollectionMemberAccess;
}

/** Lite page shape returned by `GET …/collections/{id}/pages-search/`. Every field except `id` is optional. */
export interface CollectionPageSearch {
  id: string;
  logo_props?: unknown;
  name?: string;
}

/** PATCH body for one membership row. */
export interface UpdateCollectionMember {
  access?: CollectionMemberAccess;
}

/** The short form of a page that `fields: ["page_summary"]` puts on an {@link AttachedCollectionPage}. */
export interface AttachedPageSummary {
  id: string;
  access?: PageAccess;
  archived_at?: string | null;
  can_view?: boolean;
  collection_id?: string | null;
  created_at?: string;
  created_by?: string | null;
  deleted_at?: string | null;
  is_description_empty?: boolean;
  is_favorite?: boolean;
  is_locked?: boolean;
  is_shared?: boolean;
  label_ids?: string[];
  logo_props?: unknown;
  moved_to_page?: string | null;
  moved_to_project?: string | null;
  name?: string;
  owned_by?: string;
  parent_id?: string | null;
  shared_access?: number | null;
  sort_order?: number;
  sub_pages_count?: number;
  updated_at?: string;
  updated_by?: string | null;
  workspace?: string;
}

/** A page as `CollectionPages.list` answers it: the page, plus the summary when asked for. */
export interface AttachedCollectionPage extends Page {
  page_summary?: AttachedPageSummary;
}

/** The link between a page and a collection. `id` is the link's own id; the page is `page_id`. */
export interface CollectionPage {
  id: string;
  collection_id?: string;
  created_at?: string;
  created_by_id?: string | null;
  page_id?: string;
  sort_order?: number | null;
}

/** Where to put the page: last (`append`), or next to `target_page_id` (`before`/`after`). No `parent_id` means the top level. */
export type CollectionPagePlacement =
  | { type: "append"; parent_id?: string | null }
  | { type: "before" | "after"; target_page_id: string; parent_id?: string | null };

/** PATCH body for `CollectionPages.update`. `placement` wins over `sort_order`. */
export interface UpdateCollectionPage {
  /** Move the page to this collection. */
  collection_id?: string;
  placement?: CollectionPagePlacement;
  sort_order?: number;
}
