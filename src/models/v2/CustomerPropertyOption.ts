/** An option on an `OPTION`-type customer property. */
export interface CustomerPropertyOption {
  id: string;
  property_id?: string;
  name?: string;
  description?: string;
  /** At most one option per property is the default, and the default option must stay active. */
  is_default?: boolean;
  is_active?: boolean;
  sort_order?: number;
  external_id?: string | null;
  external_source?: string | null;
  created_at?: string;
  updated_at?: string;
}

/**
 * One option on write — the POST body of the options routes, and the shape of each inline
 * option on `CreateCustomerProperty.options`. `name` is required.
 */
export interface CreateCustomerPropertyOption {
  name: string;
  description?: string;
  is_default?: boolean;
  is_active?: boolean;
  external_id?: string | null;
  external_source?: string | null;
}

/** PATCH body — any subset of the write fields. */
export type UpdateCustomerPropertyOption = Partial<CreateCustomerPropertyOption>;
