/**
 * Whose sign-in the agent's connectors use: its creator's, or that of the person whose action
 * started the run. With `agent_user`, scheduled runs and runs started by a `workitem_*` trigger use
 * the creator's.
 */
export type AgentCredentialUsage = "agent_creator" | "agent_user";

export type AgentTriggerType =
  | "mention"
  | "assignment"
  | "schedule"
  | "workitem_created"
  | "workitem_updated"
  | "workitem_state_changed"
  | "workitem_assignee_changed"
  | "workitem_comment_added"
  | "slack_message_posted"
  | "slack_reaction_added"
  | "github_pr_opened"
  | "github_pr_merged"
  | "github_issue_opened"
  | "github_label_added";

export type AgentResourceType = "web_search" | "mcp_application" | "plane_project";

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
 * A `plane_project` with no `resource_id` covers every project.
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
  model_id?: string | null;
  is_active?: boolean;
  template_id?: string | null;
  max_credit_usage?: number | null;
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
  type: AgentTriggerType;
  config?: Record<string, unknown>;
  is_active?: boolean;
}

/**
 * One resource grant in a create or update body. A `plane_project` without a `resource_id` grants
 * every project; an `mcp_application` needs the connector's id. Give each row of one
 * `resource_type` its own `slug`.
 */
export interface AgentResourceInput {
  name: string;
  resource_type: AgentResourceType;
  slug?: string;
  resource_id?: string | null;
  is_enabled?: boolean;
  enabled_tools?: string[];
  config?: Record<string, unknown>;
}

/** POST body. A `triggers` or `resources` list becomes the agent's rows of that kind. */
export interface CreateAgent {
  name: string;
  description?: string;
  skills?: unknown;
  avatar_props?: unknown;
  instructions_html?: string;
  model_id?: string | null;
  is_active?: boolean;
  max_credit_usage?: number;
  mcp_cred_usage_type?: AgentCredentialUsage;
  triggers?: AgentTriggerInput[];
  resources?: AgentResourceInput[];
}

/**
 * PATCH body — every field optional. Only `model_id` can be `null`, which clears it. A `triggers` or
 * `resources` list replaces every saved row of its kind.
 *
 * `expected_updated_at` is the agent's `updated_at` exactly as you read it. With it, the
 * update is refused with a 409 `agent_changed` when someone changed the agent after that
 * read, instead of overwriting their change.
 */
export type UpdateAgent = Partial<CreateAgent> & { expected_updated_at?: string };
