import { AgentRunLite, UserLite } from "./Expanded";

/** `INTERNAL` | `EXTERNAL` — the golden's `WorkItemCommentAccessEnum`. */
export type WorkItemCommentAccess = "INTERNAL" | "EXTERNAL";

/** A comment on a work item. Every field except `id` is optional — see {@link WorkItem}. */
export interface WorkItemComment {
  id: string;
  access?: WorkItemCommentAccess;
  /** You get this only if you send `expand=actor`. */
  actor?: UserLite | null;
  actor_id?: string | null;
  /** You get this only if you send `expand=agent_run`. */
  agent_run?: AgentRunLite | null;
  /**
   * The agent run this comment is the thread root of, or null — set on the comment that
   * started a run. Read-only. `?expand=agent_run` adds an `agent_run` object beside it:
   * `{ id, status, agent_user_id, native_agent_id }`.
   */
  agent_run_id?: string | null;
  attachments?: string[];
  comment_html?: string;
  comment_stripped?: string;
  created_at?: string;
  created_by_id?: string | null;
  created_via?: unknown;
  description_id?: string | null;
  edited_at?: string | null;
  external_id?: string | null;
  external_source?: string | null;
  hidden_at?: string | null;
  hidden_by_id?: string | null;
  hidden_reason?: "abuse" | "spam" | "off_topic" | "sensitive_info" | "other" | null;
  is_hidden?: boolean;
  is_member?: boolean;
  parent_id?: string | null;
  project_id?: string;
  updated_at?: string;
  updated_by_id?: string | null;
  updated_via?: unknown;
  work_item_id?: string;
  workspace_id?: string;
}

/** POST body. `comment_html` is required by the API. */
export interface CreateWorkItemComment {
  comment_html: string;
  access?: WorkItemCommentAccess;
  external_id?: string | null;
  external_source?: string | null;
  /** The comment to reply to. It must be on the same work item, and can't be a reply itself. The reply gets the same `access` as that comment. */
  parent_id?: string | null;
}

/** PATCH body — every field optional. */
export type UpdateWorkItemComment = Partial<CreateWorkItemComment>;
