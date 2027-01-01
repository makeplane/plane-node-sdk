import { BaseModel, LogoProps } from "./common";

/**
 * WorkItemType model interfaces
 */
export interface WorkItemType extends BaseModel {
  name: string;
  description?: string;
  logo_props: LogoProps;
  is_epic: boolean;
  is_default: boolean;
  is_active: boolean;
  level: number;
  workspace: string;
  project: string;
  /** The projects that use the type. Set by the API; a write ignores it. */
  project_ids?: string[];
}

export type CreateWorkItemType = Partial<WorkItemType>;

export type UpdateWorkItemType = Partial<WorkItemType>;

/**
 * DTO for linking properties to a workspace work item type
 */
export interface WorkspaceWorkItemTypePropertyLink {
  /** IDs of the workspace properties to link */
  properties: string[];
}
