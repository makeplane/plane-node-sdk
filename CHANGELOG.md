# Changelog

## 0.3.3

- Add a typed customer property options resource,
  `client.v2.workspaces.customerProperties.options` (`list`, `iterate`, `retrieve`, `create`,
  `update`, `delete`, `findByName`), over `/workspaces/{slug}/customer-properties/{property_id}/options/`.
- Add the `CustomerPropertyOption` model and the `UpdateCustomerPropertyOption` type, and add
  `is_active` to `CreateCustomerPropertyOption`. The read and update types are exported as `V2CustomerPropertyOption` and
  `V2UpdateCustomerPropertyOption`.
- `CustomerProperty.options` is now typed `CustomerPropertyOption[]` (was `unknown[]`).
- `v2.workspaces.customerProperties` now answers navigable rows: a fetched property reaches its
  options as `property.propertyOptions` (not `options`, which is a field on the row).
