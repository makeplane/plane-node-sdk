import { BaseModel, LogoProps, PriorityEnum, RowListParams } from "./common";

/**
 * Project model interfaces
 */
export interface Project extends BaseModel {
  id: string;
  total_members: number;
  total_cycles: number;
  total_modules: number;
  is_member: boolean;
  member_role: number;
  is_deployed: boolean;
  cover_image_url: string | null;
  name: string;
  description: string;
  description_html?: string;
  network?: number;
  identifier?: string;
  emoji?: string | null;
  icon_prop?: Record<string, unknown> | null;
  module_view: boolean;
  cycle_view: boolean;
  issue_views_view: boolean;
  page_view: boolean;
  intake_view: boolean;
  is_time_tracking_enabled?: boolean;
  is_issue_type_enabled?: boolean;
  guest_view_all_features: boolean;
  cover_image?: string;
  archive_in: number;
  close_in: number;
  archived_at?: Date;
  timezone: string;
  workspace: string;
  default_assignee: string | null;
  project_lead: string | null;
  cover_image_asset: string | null;
  estimate: string | null;
  default_state: string | null;
  logo_props?: LogoProps;
  /** The caller's own ordering. It is `null` for a public project they have not joined. */
  sort_order?: number | null;
  priority?: PriorityEnum;
  /** The project state. Write it as `state_id`. */
  state?: string | null;
  start_date?: string | null;
  target_date?: string | null;
}

export type CreateProject = Pick<Project, "name" | "identifier"> &
  Partial<Omit<Project, "name" | "identifier" | "state" | "sort_order">> & { state_id?: string | null };

export type UpdateProject = Partial<Omit<Project, "state" | "sort_order">> & { state_id?: string | null };

export interface ListProjectsParams extends RowListParams {
  order_by?: string;
  limit?: number;
  offset?: number;
}

/**
 * Lite project shape returned by the read-only projects-lite list endpoint,
 * intended for pickers and reference lookups.
 */
export interface ProjectLite {
  id: string;
  identifier: string;
  name: string;
  cover_image?: string;
  icon_prop?: Record<string, unknown>;
  emoji?: string;
  description?: string;
  cover_image_url?: string;
  archived_at?: string;
}

/**
 * Query params for the paginated projects-lite endpoint.
 */
export interface ListProjectsLiteParams {
  /** Include archived projects in the results (defaults to false) */
  include_archived?: boolean;
  order_by?: string;
  per_page?: number;
  cursor?: string;
  [key: string]: unknown;
}
