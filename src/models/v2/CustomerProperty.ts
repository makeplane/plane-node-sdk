export type CustomerPropertyType =
  | "TEXT"
  | "DATETIME"
  | "DECIMAL"
  | "BOOLEAN"
  | "OPTION"
  | "RELATION"
  | "URL"
  | "EMAIL"
  | "FILE";

export type CustomerPropertyRelationType = "ISSUE" | "USER";

/** One option of an `OPTION` property. Its `id` is what an update of the property names it by. */
export interface CustomerPropertyOption {
  id: string;
  name?: string;
  description?: string;
  is_active?: boolean;
  is_default?: boolean;
  sort_order?: number;
  logo_props?: unknown;
  external_id?: string | null;
  external_source?: string | null;
  parent_id?: string | null;
  property_id?: string;
  workspace_id?: string;
  created_at?: string;
  updated_at?: string;
  created_by_id?: string | null;
  updated_by_id?: string | null;
}

/** One `OPTION`-type property's option row, on write. */
export interface CreateCustomerPropertyOption {
  name: string;
  description?: string;
  is_default?: boolean;
  external_id?: string | null;
  external_source?: string | null;
}

/** A custom property on a workspace's customers (CRM object, not a work item), workspace-scoped. `name` is a server-derived slug — write `display_name` instead. */
export interface CustomerProperty {
  id: string;
  name?: string;
  display_name?: string;
  description?: string | null;
  property_type?: CustomerPropertyType;
  relation_type?: CustomerPropertyRelationType | null;
  is_active?: boolean;
  is_multi?: boolean;
  is_required?: boolean;
  default_value?: string[];
  /** The options of an `OPTION` property; empty for any other type. */
  options?: CustomerPropertyOption[];
  logo_props?: unknown;
  settings?: unknown;
  validation_rules?: unknown;
  sort_order?: number;
  external_id?: string | null;
  external_source?: string | null;
  created_at?: string;
  created_by_id?: string | null;
  updated_at?: string;
  updated_by_id?: string | null;
}

/** POST body. `display_name` and `property_type` are required; `name` is server-derived and not writable. */
export interface CreateCustomerProperty {
  display_name: string;
  property_type: CustomerPropertyType;
  description?: string | null;
  relation_type?: CustomerPropertyRelationType | null;
  is_active?: boolean;
  is_multi?: boolean;
  is_required?: boolean;
  default_value?: string[];
  options?: CreateCustomerPropertyOption[];
  logo_props?: unknown;
  settings?: unknown;
  validation_rules?: unknown;
  external_id?: string | null;
  external_source?: string | null;
}

/** With an `id`, a change to that option. Without one, a new option. Options left out stay as they are. */
export type UpdateCustomerPropertyOption =
  | (Partial<CreateCustomerPropertyOption> & { id: string })
  | CreateCustomerPropertyOption;

/** PATCH body — every field optional. What kind of property it is can't change. v2 has no PUT. */
export type UpdateCustomerProperty = Partial<
  Omit<CreateCustomerProperty, "property_type" | "is_multi" | "settings" | "options">
> & { options?: UpdateCustomerPropertyOption[] };
