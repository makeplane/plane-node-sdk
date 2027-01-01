/**
 * The short objects `?expand=` puts on a row: `expand: ["lead"]` adds `lead`, next to the
 * `lead_id` that is always there. Every field except `id` is optional, as on any read model.
 */
import type { AgentRunStatus } from "./AgentRun";
import type { PageAccess } from "./Page";
import type { PermissionSchemeNamespace } from "./PermissionScheme";
import type { StateGroup } from "./State";

export interface UserLite {
  id: string;
  avatar_url?: string | null;
  display_name?: string;
  email?: string | null;
}

/** The person behind a membership row. */
export interface MemberUserLite extends UserLite {
  avatar?: string | null;
  first_name?: string;
  is_bot?: boolean;
  last_name?: string;
}

export interface AgentRunLite {
  id: string;
  agent_user_id?: string;
  native_agent_id?: string | null;
  status?: AgentRunStatus;
}

export interface CommentLite {
  id: string;
  comment_html?: string;
}

export interface CycleLite {
  id: string;
  name?: string;
}

export interface EstimatePointLite {
  id: string;
  description?: string;
  key?: number;
  value?: string;
}

export interface LabelLite {
  id: string;
  color?: string;
  name?: string;
}

export interface MilestoneLite {
  id: string;
  target_date?: string | null;
  title?: string;
}

export interface ModuleLite {
  id: string;
  name?: string;
}

export interface PageLite {
  id: string;
  access?: PageAccess;
  archived_at?: string | null;
  is_locked?: boolean;
  name?: string;
}

/** The page behind a {@link WorkItemPage} link. */
export interface LinkedPage extends PageLite {
  created_at?: string;
  created_by_id?: string | null;
  is_global?: boolean;
  logo_props?: unknown;
  updated_at?: string;
}

export interface PermissionSchemeLite {
  id: string;
  is_system?: boolean;
  name?: string;
  namespace?: PermissionSchemeNamespace;
  slug?: string;
}

export interface ProjectLite {
  id: string;
  identifier?: string;
  logo_props?: unknown;
  name?: string;
}

export interface ReleaseTagLite {
  id: string;
  commit_hash?: string | null;
  git_tag?: string | null;
  version?: string;
}

export interface StateLite {
  id: string;
  color?: string;
  group?: StateGroup;
  name?: string;
}

export interface WorkItemLite {
  id: string;
  name?: string;
  sequence_id?: number;
}

export interface WorkItemTypeLite {
  id: string;
  is_epic?: boolean;
  logo_props?: unknown;
  name?: string;
}
