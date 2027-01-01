import axios from "axios";
import { BaseResource } from "../BaseResource";
import { checkedDownloadUrl, DEFAULT_CONTENT_TYPE, FileUpload, uploadToStorage } from "../storage";
import { Configuration } from "../../Configuration";
import {
  WorkItemAttachment,
  WorkItemAttachmentUploadRequest,
  UpdateWorkItemAttachmentRequest,
} from "../../models/Attachment";

/**
 * WorkItemAttachments API resource
 * Handles all work item attachment operations
 */
export class Attachments extends BaseResource {
  constructor(config: Configuration) {
    super(config);
  }

  /**
   * @deprecated The API answers this with a redirect to the file, so it resolves to the file's contents
   * and not to an attachment. Use `getDownloadUrl` for the file, or `list` for the record.
   */
  async retrieve(
    workspaceSlug: string,
    projectId: string,
    workItemId: string,
    attachmentId: string
  ): Promise<WorkItemAttachment> {
    return this.get<WorkItemAttachment>(
      `/workspaces/${workspaceSlug}/projects/${projectId}/work-items/${workItemId}/attachments/${attachmentId}/`
    );
  }

  /**
   * List attachments for a work item
   */
  async list(
    workspaceSlug: string,
    projectId: string,
    workItemId: string,
    params?: any
  ): Promise<WorkItemAttachment[]> {
    return this.get<WorkItemAttachment[]>(
      `/workspaces/${workspaceSlug}/projects/${projectId}/work-items/${workItemId}/attachments/`,
      params
    );
  }

  /**
   * The URL the file downloads from. It needs no Plane credentials and expires, so use it at once
   * and treat it as a secret.
   */
  async getDownloadUrl(
    workspaceSlug: string,
    projectId: string,
    workItemId: string,
    attachmentId: string
  ): Promise<string> {
    const endpoint = `/workspaces/${workspaceSlug}/projects/${projectId}/work-items/${workItemId}/attachments/${attachmentId}/`;
    const response = await axios
      .get(this.buildUrl(endpoint), {
        headers: this.getHeaders(),
        // The redirect is the answer. Following it would send the Plane key to storage.
        maxRedirects: 0,
        validateStatus: (status) => status >= 200 && status < 400,
      })
      .catch((error) => this.handleError(error));
    return checkedDownloadUrl(response.status, response.headers.location);
  }

  /**
   * Attach a file: register it, send the bytes to storage, confirm.
   */
  async uploadFromBytes(
    workspaceSlug: string,
    projectId: string,
    workItemId: string,
    file: FileUpload
  ): Promise<WorkItemAttachment> {
    const endpoint = `/workspaces/${workspaceSlug}/projects/${projectId}/work-items/${workItemId}/attachments/`;
    const upload = await this.post<{
      upload_data: { url: string; fields: Record<string, string> };
      asset_id: string;
      attachment: WorkItemAttachment;
    }>(endpoint, { name: file.name, type: file.type ?? DEFAULT_CONTENT_TYPE, size: file.data.byteLength });
    await uploadToStorage(upload.upload_data, file, upload.asset_id);
    await this.patch(`${endpoint}${upload.asset_id}/`, { is_uploaded: true });
    // The row was read before the upload, and the confirmation answers no body.
    return { ...upload.attachment, is_uploaded: true };
  }

  /**
   * Register an attachment. This is the first step of an upload; `uploadFromBytes` does all of it.
   */
  async create(
    workspaceSlug: string,
    projectId: string,
    workItemId: string,
    uploadData: WorkItemAttachmentUploadRequest
  ): Promise<WorkItemAttachment> {
    return this.post<WorkItemAttachment>(
      `/workspaces/${workspaceSlug}/projects/${projectId}/work-items/${workItemId}/attachments/`,
      uploadData
    );
  }

  /**
   * Update an attachment
   */
  async update(
    workspaceSlug: string,
    projectId: string,
    workItemId: string,
    attachmentId: string,
    updateData: UpdateWorkItemAttachmentRequest
  ): Promise<WorkItemAttachment> {
    return this.patch<WorkItemAttachment>(
      `/workspaces/${workspaceSlug}/projects/${projectId}/work-items/${workItemId}/attachments/${attachmentId}/`,
      updateData
    );
  }

  /**
   * Delete an attachment
   */
  async delete(workspaceSlug: string, projectId: string, workItemId: string, attachmentId: string): Promise<void> {
    return this.httpDelete(
      `/workspaces/${workspaceSlug}/projects/${projectId}/work-items/${workItemId}/attachments/${attachmentId}/`
    );
  }
}
