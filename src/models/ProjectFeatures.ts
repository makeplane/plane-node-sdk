/**
 * Project Features model interfaces
 */
export interface ProjectFeatures {
  epics: boolean;
  modules: boolean;
  cycles: boolean;
  views: boolean;
  pages: boolean;
  intakes: boolean;
  work_item_types: boolean;
  workflows?: boolean;
  parallel_cycles?: boolean;
  project_updates?: boolean;
  manually_start_end_cycles?: boolean;
  milestones?: boolean;
}

export type UpdateProjectFeatures = Partial<ProjectFeatures>;
