/** Whose connector sign-in the agent uses: its creator's, or the person it is acting for. */
export type AgentCredentialUsage = "agent_creator" | "agent_user";

/** Something that starts the agent. `config` is shaped by `type`. */
export interface AgentTrigger {
  id: string;
  type?: string;
  config?: Record<string, unknown> | null;
  is_active?: boolean;
  last_fired_at?: string | null;
  next_fire_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

/**
 * Something the agent is given: projects, web search or a connector, by `resource_type`.
 * A grant with no `resource_id` covers every resource of its type.
 */
export interface AgentResource {
  id: string;
  name?: string;
  slug?: string;
  resource_type?: string;
  resource_id?: string | null;
  is_enabled?: boolean;
  enabled_tools?: string[];
  config?: Record<string, unknown> | null;
  created_at?: string;
  updated_at?: string;
}

/**
 * A workspace's own AI agent, with its triggers and resources. Every field except `id` is
 * optional — `?fields=` can omit any of them, and a list leaves out `instructions`,
 * `instructions_json` and `instructions_html` unless `fields` names them.
 */
export interface Agent {
  id: string;
  name?: string;
  slug?: string;
  description?: string | null;
  skills?: unknown;
  prompts?: unknown;
  avatar_props?: unknown;
  avatar_asset_id?: string | null;
  avatar_url?: string | null;
  instructions?: string | null;
  instructions_json?: unknown;
  instructions_html?: string | null;
  model_provider?: string | null;
  model_id?: string | null;
  temperature?: number | null;
  max_iterations?: number | null;
  timeout_seconds?: number | null;
  is_active?: boolean;
  template_id?: string | null;
  max_concurrent_runs?: number | null;
  max_token_usage?: number | null;
  max_credit_usage?: number | null;
  token_used?: number | null;
  test_run_status?: unknown;
  credential_id?: string | null;
  mcp_cred_usage_type?: AgentCredentialUsage | null;
  bot_user_id?: string | null;
  triggers?: AgentTrigger[];
  resources?: AgentResource[];
  /** To the microsecond: send it back as `UpdateAgent.expected_updated_at`. */
  updated_at?: string;
  created_at?: string;
  created_by_id?: string | null;
  updated_by_id?: string | null;
}

/** One trigger in a create or update body. Plane checks `config` against `type`. */
export interface AgentTriggerInput {
  type: string;
  config?: Record<string, unknown>;
  is_active?: boolean;
}

/** One resource grant in a create or update body. Leave out `resource_id` to grant every resource of the type. */
export interface AgentResourceInput {
  name: string;
  resource_type: string;
  slug?: string;
  resource_id?: string | null;
  is_enabled?: boolean;
  enabled_tools?: string[];
  config?: Record<string, unknown>;
}

/**
 * POST body. `template_id` starts the agent from a template and can't be changed later. A
 * `triggers` or `resources` list becomes the agent's rows of that kind.
 */
export interface CreateAgent {
  name: string;
  description?: string | null;
  skills?: unknown;
  prompts?: unknown;
  avatar_props?: unknown;
  instructions_json?: unknown;
  instructions_html?: string;
  model_provider?: string | null;
  model_id?: string | null;
  temperature?: number;
  max_iterations?: number;
  timeout_seconds?: number;
  is_active?: boolean;
  max_concurrent_runs?: number;
  max_token_usage?: number | null;
  max_credit_usage?: number | null;
  mcp_cred_usage_type?: AgentCredentialUsage;
  template_id?: string | null;
  triggers?: AgentTriggerInput[];
  resources?: AgentResourceInput[];
}

/**
 * PATCH body — every field optional; `null` clears a nullable field. A `triggers` or
 * `resources` list replaces every saved row of its kind.
 *
 * `expected_updated_at` is the agent's `updated_at` exactly as you read it. With it, the
 * update is refused with a 409 `agent_changed` when someone changed the agent after that
 * read, instead of overwriting their change.
 */
export type UpdateAgent = Partial<Omit<CreateAgent, "template_id">> & { expected_updated_at?: string };
