import { PresignedUpload } from "./common";

/** A workspace-scoped file asset (two-step S3 upload). Every field except `id` is optional. */
export interface WorkspaceAsset {
  id: string;
  asset_url?: string | null;
  attributes?: unknown;
  content_type?: string | null;
  created_at?: string;
  created_by_id?: string | null;
  entity_type?: string | null;
  external_id?: string | null;
  external_source?: string | null;
  is_uploaded?: boolean;
  name?: string | null;
  size?: number;
  updated_at?: string;
  updated_by_id?: string | null;
}

/** Answer of the upload-credential step. `upload_data` exists only here: send `fields`, then the file, to `url`. */
export interface WorkspaceAssetUpload {
  /** The id to confirm with `update`. */
  asset_id: string;
  asset_url: string | null;
  asset: WorkspaceAsset;
  upload_data: PresignedUpload | null;
}

/** POST body for the upload-credential step. */
export interface WorkspaceAssetUploadRequest {
  name: string;
  size: number;
  /** Defaults to `"WORK_ITEM_IMPORT"`. */
  entity_type?: string;
  /** Defaults to `"application/octet-stream"`. */
  type?: string;
}

/** PATCH body for the confirm-upload step. Genuinely empty — the view ignores the body and marks it uploaded. */
export type WorkspaceAssetConfirmRequest = Record<string, never>;
