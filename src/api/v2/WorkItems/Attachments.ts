import { PlaneError } from "../../../errors/PlaneError";
import { Page } from "../../../models/v2/common";
import {
  WorkItemAttachment,
  WorkItemAttachmentConfirmRequest,
  WorkItemAttachmentUpload,
  WorkItemAttachmentUploadRequest,
} from "../../../models/v2/WorkItemAttachment";
import {
  DEFAULT_CONTENT_TYPE,
  DownloadedFile,
  downloadFromStorage,
  DownloadOptions,
  FileUpload,
  uploadToStorage,
} from "../../storage";
import { FIELDS, ORDER_BY } from "../generated/constants";
import { AnyOperationId, V2Resource } from "../kernel/resource";

export type WorkItemAttachmentField = (typeof FIELDS)["attachments_list"][number];
export type WorkItemAttachmentOrderBy = (typeof ORDER_BY)["attachments_list"][number];

export interface ListWorkItemAttachmentsParams {
  fields?: readonly WorkItemAttachmentField[];
  external_id?: string;
  external_source?: string;
  is_uploaded?: boolean;
  order_by?: WorkItemAttachmentOrderBy;
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/** `?fields=` on a single-row read or write. */
export interface WorkItemAttachmentFieldsParams {
  fields?: readonly WorkItemAttachmentField[];
}

/**
 * Work item attachments. `uploadFromBytes` does the whole upload; `create` and `update` are its first
 * and last steps, for a caller that sends the bytes itself.
 */
export class Attachments extends V2Resource<
  WorkItemAttachment,
  WorkItemAttachmentUploadRequest,
  WorkItemAttachmentConfirmRequest
> {
  /** Exported from the v2 barrel as `WorkItemAttachments`; `exported-names.test.ts` pins the two together. */
  static readonly publicName = "WorkItemAttachments";

  protected path = "/workspaces/{slug}/projects/{project_id}/work-items/{work_item_id}/attachments/";
  protected operations: Record<string, AnyOperationId> = {
    list: "attachments_list",
    retrieve: "attachments_retrieve",
    create: "attachments_create",
    update: "attachments_partial_update",
    delete: "attachments_destroy",
    getDownloadUrl: "attachments_download",
    download: "attachments_download",
    // The composite answers what its last step does, so `fields` is checked against that step.
    uploadFromBytes: "attachments_partial_update",
  };

  /**
   * One page of `WorkItemAttachment` rows. Use `iterate` to follow pages automatically.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<WorkItemAttachmentField, "all"> & keyof WorkItemAttachment>(
    slug: string,
    project: string,
    workItem: string,
    params: ListWorkItemAttachmentsParams & { fields: readonly F[] }
  ): Promise<Page<Pick<WorkItemAttachment, F | "id">>>;
  /** One page of `WorkItemAttachment` rows. Use `iterate` to follow pages automatically. */
  list(
    slug: string,
    project: string,
    workItem: string,
    params?: ListWorkItemAttachmentsParams
  ): Promise<Page<WorkItemAttachment>>;
  list(
    slug: string,
    project: string,
    workItem: string,
    params?: ListWorkItemAttachmentsParams
  ): Promise<Page<WorkItemAttachment>> {
    return this.doList({ slug, project_id: project, work_item_id: workItem }, params as Record<string, unknown>);
  }

  /** Every attachment, following pages automatically. */
  iterate<F extends Exclude<WorkItemAttachmentField, "all"> & keyof WorkItemAttachment>(
    slug: string,
    project: string,
    workItem: string,
    params: Omit<ListWorkItemAttachmentsParams, "offset" | "count"> & { fields: readonly F[] }
  ): AsyncGenerator<Pick<WorkItemAttachment, F | "id">>;
  /** Every attachment, following pages automatically. */
  iterate(
    slug: string,
    project: string,
    workItem: string,
    params?: Omit<ListWorkItemAttachmentsParams, "offset" | "count">
  ): AsyncGenerator<WorkItemAttachment>;
  iterate(
    slug: string,
    project: string,
    workItem: string,
    params?: Omit<ListWorkItemAttachmentsParams, "offset" | "count">
  ): AsyncGenerator<WorkItemAttachment> {
    return this.doIterate({ slug, project_id: project, work_item_id: workItem }, params as Record<string, unknown>);
  }

  retrieve<F extends Exclude<WorkItemAttachmentField, "all"> & keyof WorkItemAttachment>(
    slug: string,
    project: string,
    workItem: string,
    attachment: string,
    params: { fields: readonly F[] }
  ): Promise<Pick<WorkItemAttachment, F | "id">>;
  retrieve(
    slug: string,
    project: string,
    workItem: string,
    attachment: string,
    params?: WorkItemAttachmentFieldsParams
  ): Promise<WorkItemAttachment>;
  retrieve(
    slug: string,
    project: string,
    workItem: string,
    attachment: string,
    params?: WorkItemAttachmentFieldsParams
  ): Promise<WorkItemAttachment> {
    return this.doRetrieve(
      { slug, project_id: project, work_item_id: workItem, pk: attachment },
      params as Record<string, unknown>
    );
  }

  /**
   * Step 1: get upload credentials. Follow up with `update(..., { is_uploaded: true })`
   * once the bytes land.
   *
   * Deliberately offers no `fields`, though `attachments_create` declares it: the presigned
   * upload data exists only in this reply, so a projection could strand the caller mid-upload
   * with no way to re-fetch it. Named in `ONE_TIME_RESPONSES` in
   * `tests/unit/v2/fields-coverage.test.ts`.
   */
  create(
    slug: string,
    project: string,
    workItem: string,
    data: WorkItemAttachmentUploadRequest
  ): Promise<WorkItemAttachmentUpload> {
    return this.doCustomAction<WorkItemAttachmentUpload>("create", {
      pathParams: { slug, project_id: project, work_item_id: workItem },
      data,
    });
  }

  /** Attach a file: register it, send the bytes to storage, confirm. Answers the confirmed attachment. */
  uploadFromBytes<F extends Exclude<WorkItemAttachmentField, "all"> & keyof WorkItemAttachment>(
    slug: string,
    project: string,
    workItem: string,
    file: FileUpload,
    params: WorkItemAttachmentFieldsParams & { fields: readonly F[] }
  ): Promise<Pick<WorkItemAttachment, F | "id">>;
  /** Attach a file: register it, send the bytes to storage, confirm. Answers the confirmed attachment. */
  uploadFromBytes(
    slug: string,
    project: string,
    workItem: string,
    file: FileUpload,
    params?: WorkItemAttachmentFieldsParams
  ): Promise<WorkItemAttachment>;
  async uploadFromBytes(
    slug: string,
    project: string,
    workItem: string,
    file: FileUpload,
    params?: WorkItemAttachmentFieldsParams
  ): Promise<WorkItemAttachment> {
    // A bad `fields` must fail before the file is stored, not after.
    this.query(params as Record<string, unknown>, "uploadFromBytes");
    const upload = await this.create(slug, project, workItem, {
      name: file.name,
      type: file.type ?? DEFAULT_CONTENT_TYPE,
      size: file.data.byteLength,
    });
    if (!upload.upload_data) throw new PlaneError("The server gave no upload URL for the attachment.");
    await uploadToStorage(upload.upload_data, file);
    return this.update(slug, project, workItem, upload.asset_id, { is_uploaded: true }, params);
  }

  /** A short-lived storage URL for the file. It needs no Plane credentials, so treat it as a secret. */
  async getDownloadUrl(slug: string, project: string, workItem: string, attachment: string): Promise<string> {
    const ids = { slug, project_id: project, work_item_id: workItem, pk: attachment };
    return this.transport.redirectLocation(`${this.detailUrl(ids, "getDownloadUrl")}download/`);
  }

  /** Fetch the file's bytes from storage. */
  async download(
    slug: string,
    project: string,
    workItem: string,
    attachment: string,
    options?: DownloadOptions
  ): Promise<DownloadedFile> {
    return downloadFromStorage(await this.getDownloadUrl(slug, project, workItem, attachment), options);
  }

  /** Step 2: confirm the upload. */
  update<F extends Exclude<WorkItemAttachmentField, "all"> & keyof WorkItemAttachment>(
    slug: string,
    project: string,
    workItem: string,
    attachment: string,
    data: WorkItemAttachmentConfirmRequest,
    params: WorkItemAttachmentFieldsParams & { fields: readonly F[] }
  ): Promise<Pick<WorkItemAttachment, F | "id">>;
  /** Step 2: confirm the upload. */
  update(
    slug: string,
    project: string,
    workItem: string,
    attachment: string,
    data: WorkItemAttachmentConfirmRequest,
    params?: WorkItemAttachmentFieldsParams
  ): Promise<WorkItemAttachment>;
  update(
    slug: string,
    project: string,
    workItem: string,
    attachment: string,
    data: WorkItemAttachmentConfirmRequest,
    params?: WorkItemAttachmentFieldsParams
  ): Promise<WorkItemAttachment> {
    return this.doUpdate(
      data,
      { slug, project_id: project, work_item_id: workItem, pk: attachment },
      params as Record<string, unknown>
    );
  }

  delete(slug: string, project: string, workItem: string, attachment: string): Promise<void> {
    return this.doDelete({ slug, project_id: project, work_item_id: workItem, pk: attachment });
  }
}
