/** A workspace page-label catalog entry — not the per-page association (see `PageLabels.add`/`remove`). */
export interface PageLabel {
  id: string;
  name?: string;
  color?: string;
  sort_order?: number;
  workspace_id?: string;
  created_at?: string;
  updated_at?: string;
  created_by_id?: string | null;
  updated_by_id?: string | null;
}

/** POST body. `name` is required by the API; `sort_order` is server-assigned, so it is not writable here. */
export interface CreatePageLabel {
  name: string;
  color?: string;
}

/** PATCH body — every field optional. */
export type UpdatePageLabel = Partial<CreatePageLabel>;
