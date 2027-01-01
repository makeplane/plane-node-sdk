export type WebhookContentType = "application/json" | "application/x-www-form-urlencoded";

/** A workspace webhook. `secret_key` is never present here — returned once from `create`/`regenerate`, see {@link WebhookCreateResponse}. */
export interface Webhook {
  id: string;
  content_type?: WebhookContentType;
  created_at?: string;
  created_by_id?: string | null;
  is_active?: boolean;
  last_used_filter?: string;
  name?: string | null;
  pql_filters?: unknown;
  rich_filters?: unknown;
  scopes?: string[];
  updated_at?: string;
  updated_by_id?: string | null;
  url?: string;
  version?: string;
}

/** POST body. `url` is required in practice for create (server rejects one without it); {@link UpdateWebhook} makes it optional. */
export interface CreateWebhook {
  url: string;
  content_type?: WebhookContentType;
  is_active?: boolean;
  /** Which filter the webhook uses: `rich_filters` is the one that people pick in the app, and `pql_filters` is a PQL query. If you send only one of them, this changes to that one. */
  last_used_filter?: string;
  name?: string | null;
  /** Only call the webhook for work items that match this PQL query: `{"stripped": "<query>"}`. */
  pql_filters?: unknown;
  rich_filters?: unknown;
  scopes?: string[];
  version?: string;
}

/** PATCH body — every field optional, including `url`. v2 has no PUT. */
export type UpdateWebhook = Partial<CreateWebhook>;

/** Create/regenerate response — includes `secret_key` once. Never returned from list/retrieve/update. */
export interface WebhookCreateResponse extends Webhook {
  secret_key?: string;
}
