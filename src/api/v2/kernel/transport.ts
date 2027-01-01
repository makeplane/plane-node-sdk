import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, isAxiosError } from "axios";
import { Configuration } from "../../../Configuration";
import { PlaneApiError } from "../../../errors/PlaneApiError";
import { PlaneNetworkError } from "../../../errors/PlaneNetworkError";
import { checkedDownloadUrl } from "../../storage";

export const API_V2_PREFIX = "/api/v2";

/**
 * HTTP plumbing for api_v2. Uses its own axios instance to avoid colliding with BaseResource's v1 interceptors.
 */
export class V2Transport {
  private client: AxiosInstance;

  constructor(public config: Configuration) {
    this.client = axios.create({
      baseURL: `${config.baseUrl.replace(/\/$/, "")}${API_V2_PREFIX}`,
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      // A 4xx must reach our own decoder rather than axios' generic error.
      validateStatus: () => true,
    });
  }

  async request<T>(
    method: string,
    path: string,
    options: { params?: Record<string, unknown>; data?: unknown } = {}
  ): Promise<T> {
    return (await this.requestWithStatus<T>(method, path, options)).data;
  }

  /** `request`, plus the status, for an operation where two success codes mean different things. */
  async requestWithStatus<T>(
    method: string,
    path: string,
    options: { params?: Record<string, unknown>; data?: unknown } = {}
  ): Promise<{ data: T; status: number }> {
    const { status, data } = await this.send({ method, url: path, params: options.params, data: options.data });
    return { data: (status === 204 ? undefined : data) as T, status };
  }

  /** Read the signed storage URL a download route redirects to, without following it. */
  async redirectLocation(path: string): Promise<string> {
    const response = await this.send({ method: "GET", url: path, maxRedirects: 0 });
    return checkedDownloadUrl(response.status, response.headers.location);
  }

  private async send(config: AxiosRequestConfig): Promise<AxiosResponse> {
    try {
      const response = await this.client.request({ ...config, headers: this.authHeaders() });
      // A 3xx is an answer only to the one caller that asked not to follow it.
      const ceiling = config.maxRedirects === 0 ? 400 : 300;
      if (response.status >= 200 && response.status < ceiling) return response;
      throw PlaneApiError.fromPayload(response.status, response.data);
    } catch (error) {
      if (error instanceof PlaneApiError) throw error;
      if (isAxiosError(error)) {
        // `validateStatus: () => true` means axios only throws here with no response at
        // all (network/DNS/TLS/timeout) — a real HTTP response is decoded above instead,
        // so don't fabricate a fake "HTTP 500"; use `error.message`.
        if (error.response) {
          throw PlaneApiError.fromPayload(error.response.status, error.response.data);
        }
        // The error prints with its cause, and both of these carry the key.
        error.request = undefined;
        error.config?.headers.delete(["X-Api-Key", "Authorization"]);
        throw new PlaneNetworkError(error.message || "Network request failed.", error);
      }
      throw error;
    }
  }

  private authHeaders(): Record<string, string> {
    const headers: Record<string, string> = {};
    if (this.config.apiKey) headers["X-Api-Key"] = this.config.apiKey;
    if (this.config.accessToken) headers["Authorization"] = `Bearer ${this.config.accessToken}`;
    return headers;
  }
}
