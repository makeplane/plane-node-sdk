import { PresignedUpload } from "./common";

/** `entity_type` accepted by {@link UserAssetUploadRequest}. */
export type UserAssetEntityType = "USER_AVATAR" | "USER_COVER";

/** The calling principal's avatar/cover asset (two-step S3 upload). Not workspace-scoped. */
export interface UserAsset {
  id: string;
  asset_url?: string | null;
  attributes?: unknown;
  content_type?: string | null;
  created_at?: string;
  created_by_id?: string | null;
  entity_type?: string | null;
  is_uploaded?: boolean;
  name?: string | null;
  size?: number;
  updated_at?: string;
  updated_by_id?: string | null;
  user_id?: string | null;
}

/** Answer of the upload-credential step. `upload_data` exists only here: send `fields`, then the file, to `url`. */
export interface UserAssetUpload {
  /** The id to confirm with `update`. */
  asset_id: string;
  asset_url: string | null;
  asset: UserAsset;
  upload_data: PresignedUpload | null;
}

/** POST body for the upload-credential step. */
export interface UserAssetUploadRequest {
  entity_type: UserAssetEntityType;
  name: string;
  size: number;
  /** Defaults to `"image/jpeg"`. */
  type?: string;
}

/** PATCH body for the confirm-upload step. Genuinely empty — see {@link WorkspaceAssetConfirmRequest}. */
export type UserAssetConfirmRequest = Record<string, never>;
