/** A workspace's feature flags — one row per workspace, addressed with no id (GET/PATCH land on the collection URL, not a `{pk}` route). */
export interface WorkspaceFeature {
  id: string;
  is_customer_enabled?: boolean;
  is_initiative_enabled?: boolean;
  is_member_project_creation_enabled?: boolean;
  is_pi_enabled?: boolean;
  is_project_grouping_enabled?: boolean;
  is_release_enabled?: boolean;
  is_state_duration_enabled?: boolean;
  is_teams_enabled?: boolean;
  is_wiki_enabled?: boolean;
  is_work_item_types_enabled?: boolean;
  is_workitem_hierarchy_enabled?: boolean;
  work_item_type_default_level?: number;
  created_at?: string;
  is_applets_enabled?: boolean;
  is_desk_enabled?: boolean;
  is_memory_enabled?: boolean;
  is_native_agents_enabled?: boolean;
  workspace_governance_status?: 0 | 1 | 2;
}

/** PATCH body — every field optional. There is no POST/full write for this singleton. */
export interface UpdateWorkspaceFeature {
  is_applets_enabled?: boolean;
  is_customer_enabled?: boolean;
  is_desk_enabled?: boolean;
  is_initiative_enabled?: boolean;
  is_member_project_creation_enabled?: boolean;
  is_memory_enabled?: boolean;
  is_native_agents_enabled?: boolean;
  is_pi_enabled?: boolean;
  is_project_grouping_enabled?: boolean;
  is_release_enabled?: boolean;
  is_state_duration_enabled?: boolean;
  is_teams_enabled?: boolean;
  is_wiki_enabled?: boolean;
  is_work_item_types_enabled?: boolean;
  is_workitem_hierarchy_enabled?: boolean;
  work_item_type_default_level?: number;
}

/** A project's feature flags — same singleton shape as {@link WorkspaceFeature}, but with no `id` field. */
export interface ProjectFeature {
  cycle_view?: boolean;
  intake_view?: boolean;
  is_automated_cycle_enabled?: boolean;
  is_epic_enabled?: boolean;
  is_manually_start_end_cycles_enabled?: boolean;
  is_milestone_enabled?: boolean;
  is_parallel_cycles_enabled?: boolean;
  is_project_updates_enabled?: boolean;
  is_work_item_types_enabled?: boolean;
  is_workflow_enabled?: boolean;
  issue_views_view?: boolean;
  module_view?: boolean;
  page_view?: boolean;
}

/** The project columns that switch a built-in view on or off, writable together with the features. */
interface ProjectViewToggles {
  cycle_view?: boolean;
  intake_view?: boolean;
  is_issue_type_enabled?: boolean;
  issue_views_view?: boolean;
  module_view?: boolean;
  page_view?: boolean;
}

/**
 * PATCH body — every field optional. There is no POST/full write for this singleton. The view toggles
 * and work item types are read-only here; change them with `Projects.updateSettings`.
 */
export type UpdateProjectFeature = Omit<ProjectFeature, keyof ProjectViewToggles | "is_work_item_types_enabled">;

/** PATCH body for `Projects.updateSettings` — send only what changes. */
export interface UpdateProjectSettings extends ProjectViewToggles {
  feature_settings?: UpdateProjectFeature;
}

/** Answer of `Projects.updateSettings`: the resulting toggles. Not a project row. */
export interface ProjectSettings extends ProjectViewToggles {
  id: string;
  feature_settings?: UpdateProjectFeature;
}
