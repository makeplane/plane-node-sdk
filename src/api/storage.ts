import axios, { isAxiosError } from "axios";
import { PlaneError } from "../errors/PlaneError";

/** A file to upload. */
export interface FileUpload {
  name: string;
  data: Uint8Array;
  /** MIME type. Defaults to `"application/octet-stream"`. */
  type?: string;
}

/** A file fetched from storage. */
export interface DownloadedFile {
  data: Buffer;
  /** The MIME type storage answered with, without parameters; empty when it sent none. */
  contentType: string;
}

export interface DownloadOptions {
  /** Refuse a file larger than this many bytes. */
  maxBytes?: number;
}

export const DEFAULT_CONTENT_TYPE = "application/octet-stream";

/**
 * Object storage, reached with a URL Plane has signed.
 *
 * A signed URL is a credential, and storage is another host. So nothing here sends a Plane key,
 * follows a redirect, or puts the URL in an error: axios errors carry the whole request, so they
 * are replaced, never passed on as a `cause`. A client of its own also keeps clear of the
 * interceptors the v1 client puts on the shared axios when logging is on.
 */
const storage = axios.create({ maxRedirects: 0, validateStatus: () => true });

/** The `Location` of a download redirect, or an error if it is not a plain http(s) URL. */
export function checkedDownloadUrl(status: number, location: unknown): string {
  if (status !== 302) throw new PlaneError("Expected a download redirect (HTTP 302).", status);
  if (typeof location !== "string" || location === "") {
    throw new PlaneError("Download redirect is missing the Location header.", status);
  }
  let url: URL | undefined;
  try {
    url = new URL(location);
  } catch {
    // Not an absolute URL; refused below with everything else.
  }
  if (!url || !/^https?:$/.test(url.protocol) || url.username || url.password || url.hash || /\s/.test(location)) {
    throw new PlaneError("Invalid download redirect Location.", status);
  }
  return location;
}

/** GET a signed URL. */
export async function downloadFromStorage(url: string, options: DownloadOptions = {}): Promise<DownloadedFile> {
  const { maxBytes } = options;
  const response = await storage
    .get<ArrayBuffer>(url, { responseType: "arraybuffer", maxContentLength: maxBytes ?? -1 })
    .catch((error: unknown) => {
      // The one failure worth telling apart: axios names the limit it enforced in the message.
      if (isAxiosError(error) && error.message.startsWith("maxContentLength")) {
        throw new PlaneError(`File exceeds the ${maxBytes} byte limit.`);
      }
      throw new PlaneError("Failed to fetch the file from storage.");
    });
  if (response.status !== 200) throw new PlaneError(`Storage returned HTTP ${response.status}.`, response.status);
  const contentType = String(response.headers["content-type"] ?? "");
  return { data: Buffer.from(response.data), contentType: contentType.split(";", 1)[0].trim().toLowerCase() };
}

/** POST a file to a presigned form: every signed field first, then the file, as storage requires. */
export async function uploadToStorage(
  form: { url: string; fields: Record<string, string> },
  file: FileUpload
): Promise<void> {
  const body = new FormData();
  for (const [name, value] of Object.entries(form.fields)) body.append(name, value);
  body.append("file", new Blob([new Uint8Array(file.data)], { type: file.type ?? DEFAULT_CONTENT_TYPE }), file.name);
  const response = await storage.post(form.url, body).catch(() => {
    throw new PlaneError("Failed to upload the file to storage.");
  });
  if (response.status < 200 || response.status >= 300) {
    throw new PlaneError(`Storage returned HTTP ${response.status}.`, response.status);
  }
}
