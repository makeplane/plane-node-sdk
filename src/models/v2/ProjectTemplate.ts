import { PageTemplate } from "./PageTemplate";
import { CreateProject, ProjectNetwork } from "./Project";
import { WorkItemPriority } from "./WorkItem";

/** One work item a project template creates. */
export interface ProjectTemplateWorkItem {
  name: string;
  assignees?: unknown;
  description_html?: string;
  id?: string;
  labels?: unknown;
  modules?: unknown;
  parent?: Record<string, unknown>;
  /** Defaults to `"none"`. */
  priority?: WorkItemPriority;
  project?: string | null;
  properties?: unknown;
  state?: unknown;
  type?: unknown;
  workspace?: string;
}

/** The project a project template creates — `template_data` on write. */
export interface ProjectTemplateData {
  name: string;
  /** Months (0..12) after which finished work items nobody changed are archived; `0` turns it off. */
  archive_in?: number;
  auto_reminder_days?: number;
  automations?: unknown;
  /** Months (0..12) after which open work items nobody changed are cancelled; `0` turns it off. */
  close_in?: number;
  cover_asset?: string | null;
  cycle_view?: boolean;
  default_assignee?: unknown;
  default_state?: unknown;
  description?: string;
  epics?: unknown;
  estimates?: unknown;
  guest_view_all_features?: boolean;
  imported_types?: unknown;
  intake_settings?: unknown;
  intake_view?: boolean;
  is_automated_cycle_enabled?: boolean;
  is_epic_enabled?: boolean;
  is_issue_type_enabled?: boolean;
  is_manually_start_end_cycles_enabled?: boolean;
  is_milestone_enabled?: boolean;
  is_parallel_cycles_enabled?: boolean;
  is_project_updates_enabled?: boolean;
  is_release_enabled?: boolean;
  is_time_tracking_enabled?: boolean;
  is_workflow_enabled?: boolean;
  issue_views_view?: boolean;
  labels?: unknown;
  logo_props?: unknown;
  module_view?: boolean;
  modules?: unknown;
  network?: ProjectNetwork;
  page_view?: boolean;
  priority?: WorkItemPriority;
  project_lead?: unknown;
  project_state?: unknown;
  release_labels?: unknown;
  release_tags?: unknown;
  start_date?: string | null;
  states?: unknown;
  target_date?: string | null;
  timezone?: string;
  workflows?: unknown;
  workitem_types?: unknown;
  /** Replaces the current list. */
  workitems?: ProjectTemplateWorkItem[];
}

/** A project template — a reusable project setup. Always workspace-scoped. */
export interface ProjectTemplate extends Omit<PageTemplate, "page_count" | "project_id"> {
  category_ids?: string[];
  description?: unknown;
  /** Only on the answer to an update: how many workflow/default-state references a removed state took with it. */
  dropped_state_refs?: number;
  is_verified?: boolean;
}

/** POST body. `name` and `template_data` are required by the API. */
export interface CreateProjectTemplate {
  name: string;
  template_data: ProjectTemplateData;
  description?: unknown;
  description_html?: string;
  /** Defaults to `false`. */
  is_published?: boolean;
  short_description?: string | null;
}

/** PATCH body — every field optional. v2 has no PUT. */
export type UpdateProjectTemplate = Partial<Omit<CreateProjectTemplate, "template_data">> & {
  template_data?: Partial<ProjectTemplateData>;
};

/** POST body for `ProjectTemplates.use`: the project to create. The two people are `default_assignee`/`project_lead` here, without the `_id`. */
export interface ProjectTemplateUseRequest extends Omit<
  CreateProject,
  "default_assignee_id" | "default_state_id" | "estimate_id" | "guest_view_all_features" | "project_lead_id"
> {
  default_assignee?: string | null;
  project_lead?: string | null;
}
