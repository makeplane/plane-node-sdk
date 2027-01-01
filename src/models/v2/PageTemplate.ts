/** The page a page template creates — `template_data` on write. */
export interface PageTemplateData {
  name: string;
  /** Sub-pages, each shaped like this object. */
  children?: Record<string, unknown>[];
  color?: string;
  description_html?: string;
  id?: string;
  logo_props?: unknown;
  parent?: unknown;
  project?: string | null;
  sort_order?: number;
  view_props?: unknown;
  workspace?: string;
}

/** A page template — a reusable page and its sub-pages. Project- or workspace-scoped, same row shape. */
export interface PageTemplate {
  id: string;
  created_at?: string;
  created_by_id?: string | null;
  description_html?: string;
  is_published?: boolean;
  name?: string;
  /** How many pages the template creates, sub-pages included. */
  page_count?: number;
  /** `null` on a workspace-scoped template. */
  project_id?: string | null;
  short_description?: string | null;
  short_id?: string | null;
  slug?: string | null;
  template_data?: Record<string, unknown> | null;
  template_type?: string;
  updated_at?: string;
  updated_by_id?: string | null;
  workspace_id?: string;
}

/** POST body. `name` and `template_data` are required by the API. */
export interface CreatePageTemplate {
  name: string;
  template_data: PageTemplateData;
  description_html?: string;
  /** Defaults to `false`. */
  is_published?: boolean;
  short_description?: string | null;
}

/** PATCH body — every field optional, the ones inside `template_data` included. v2 has no PUT. */
export type UpdatePageTemplate = Partial<Omit<CreatePageTemplate, "template_data">> & {
  template_data?: Partial<PageTemplateData>;
};
