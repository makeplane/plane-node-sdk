/** Options of an OPTION-typed property — same shape at project or workspace scope. */

/** Every field except `id` is optional — see {@link WorkItemProperty} for why. */
export interface WorkItemPropertyOptionLite {
  id: string;
  color?: string | null;
  context_id?: string | null;
  description?: string;
  external_id?: string | null;
  external_source?: string | null;
  is_active?: boolean;
  is_default?: boolean;
  logo_props?: unknown;
  name?: string;
  /** The option one level up. Only for a cascading property. */
  parent_id?: string | null;
  /** Display settings for the option, such as `{"color": "#DC2626"}`. Empty when the option has no color. */
  settings?: unknown;
  sort_order?: number;
  updated_at?: string;
  updated_by_id?: string | null;
}

/** POST body. `name` is required by the API. */
export interface CreateWorkItemPropertyOption {
  name: string;
  color?: unknown;
  description?: string;
  external_id?: string | null;
  external_source?: string | null;
  is_active?: boolean;
  is_default?: boolean;
  settings?: unknown;
}

/** POST body on a workspace property. */
export interface CreateWorkspaceWorkItemPropertyOption extends CreateWorkItemPropertyOption {
  /** The context to put the option in. Left out, it goes in the property's default one. */
  context_id?: string;
}

/** PATCH body — every field optional. v2 has no PUT. */
export type UpdateWorkItemPropertyOption = Partial<CreateWorkItemPropertyOption>;

/** One option written inline through `options` on a property. On an update, a new name is added; the rest stay as they are. */
export interface WorkItemPropertyOptionSeed {
  name: string;
  /** An option the property already has. It is left as it is. */
  id?: string;
  color?: string | null;
  is_active?: boolean;
  /** Display settings for the option, such as `{"color": "#DC2626"}`. */
  settings?: unknown;
  description?: string;
  external_id?: string | null;
  external_source?: string | null;
  is_default?: boolean;
}
