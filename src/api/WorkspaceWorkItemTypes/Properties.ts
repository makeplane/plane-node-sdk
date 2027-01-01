import { BaseResource } from "../BaseResource";
import { Configuration } from "../../Configuration";
import { WorkspaceWorkItemTypePropertyLink } from "../../models/WorkItemType";

/**
 * WorkspaceWorkItemTypeProperties sub-resource
 * Manages property links on workspace-level work item types
 */
export class Properties extends BaseResource {
  constructor(config: Configuration) {
    super(config);
  }

  /**
   * List the IDs of the properties linked to the type.
   * `workspaceWorkItemProperties` has the properties themselves.
   */
  async list(workspaceSlug: string, typeId: string): Promise<string[]> {
    return this.get<string[]>(`/workspaces/${workspaceSlug}/work-item-types/${typeId}/properties/`);
  }

  /**
   * Link properties to the type. The API answers no body.
   */
  async create(workspaceSlug: string, typeId: string, data: WorkspaceWorkItemTypePropertyLink): Promise<void> {
    await this.post(`/workspaces/${workspaceSlug}/work-item-types/${typeId}/properties/`, data);
  }

  async del(workspaceSlug: string, typeId: string, propertyId: string): Promise<void> {
    return this.httpDelete(`/workspaces/${workspaceSlug}/work-item-types/${typeId}/properties/${propertyId}/`);
  }
}
