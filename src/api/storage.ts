import { Readable } from "stream";
import axios from "axios";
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
  data: Uint8Array;
  /** The MIME type storage answered with, without parameters; empty when it sent none. */
  contentType: string;
}

export interface DownloadOptions {
  /** Refuse a file larger than this many bytes. */
  maxBytes?: number;
  /** Refuse a file whose MIME type is not one of these, such as `["image/png", "image/jpeg"]`. */
  allowedContentTypes?: readonly string[];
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
// `create` copies the shared defaults, and an application may keep its own credentials there.
Object.assign(storage.defaults, { headers: {}, auth: undefined, params: undefined, baseURL: undefined });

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

/** GET a signed URL. What can be refused without reading the file is refused before it is read. */
export async function downloadFromStorage(url: string, options: DownloadOptions = {}): Promise<DownloadedFile> {
  const { maxBytes = Infinity, allowedContentTypes } = options;
  let body: Readable | undefined;
  try {
    const response = await storage.get<Readable>(url, { responseType: "stream" });
    body = response.data;
    if (response.status !== 200) throw new PlaneError(`Storage returned HTTP ${response.status}.`, response.status);

    const [mimeType] = String(response.headers["content-type"] ?? "").split(";", 1);
    const contentType = mimeType.trim().toLowerCase();
    if (allowedContentTypes && !allowedContentTypes.includes(contentType)) {
      const supported = allowedContentTypes.join(", ");
      throw new PlaneError(`Unsupported content type "${contentType || "unknown"}". Supported: ${supported}.`);
    }

    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of body as AsyncIterable<Buffer>) {
      size += chunk.length;
      // Not `size > maxBytes`, which NaN would pass.
      if (!(size <= maxBytes)) throw new PlaneError(`File exceeds the ${maxBytes} byte limit.`);
      chunks.push(chunk);
    }
    return { data: Buffer.concat(chunks), contentType };
  } catch (error) {
    // Anything that is not ours is an axios or socket error, which can carry the signed URL.
    throw error instanceof PlaneError ? error : new PlaneError("Failed to fetch the file from storage.");
  } finally {
    body?.destroy();
  }
}

/**
 * POST a file to a presigned form: every signed field first, then the file, as storage requires.
 * `attachment` is the id it was registered under, which a caller needs to clean up after a failure.
 */
export async function uploadToStorage(
  form: { url: string; fields: Record<string, string> } | null | undefined,
  file: FileUpload,
  attachment: string
): Promise<void> {
  const failure = (reason: string, status?: number) =>
    new PlaneError(`${reason} Attachment ${attachment} has no file: delete it before you try again.`, status);

  if (!form) throw failure("The server gave no upload URL.");
  const body = new FormData();
  for (const [name, value] of Object.entries(form.fields)) body.append(name, value);
  body.append("file", new Blob([new Uint8Array(file.data)], { type: file.type ?? DEFAULT_CONTENT_TYPE }), file.name);
  const response = await storage.post(form.url, body).catch(() => {
    throw failure("Failed to upload the file to storage.");
  });
  if (response.status < 200 || response.status >= 300) {
    throw failure(`Storage returned HTTP ${response.status}.`, response.status);
  }
}
