import { Page } from "../../models/v2/common";
import { AuditLog, AuditLogCategory, AuditLogOutcome } from "../../models/v2/AuditLog";
import { FIELDS, ORDER_BY } from "./generated/constants";
import { AnyOperationId, V2Resource } from "./kernel/resource";

export type AuditLogField = (typeof FIELDS)["audit_logs_list"][number];
export type AuditLogOrderBy = (typeof ORDER_BY)["audit_logs_list"][number];

export interface ListAuditLogsParams {
  fields?: readonly AuditLogField[];
  actor_id?: string;
  /** One, or several separated by commas. So are the id, name and type filters. */
  category?: AuditLogCategory | (string & {});
  outcome?: AuditLogOutcome | (string & {});
  event_name?: string;
  ip_address?: string;
  project_id?: string;
  target_id?: string;
  target_type?: string;
  created_after?: string;
  created_before?: string;
  search?: string;
  order_by?: AuditLogOrderBy;
  /** @deprecated Audit logs page by cursor only; the API answers an offset with a 400. Use `cursor`. */
  offset?: number;
  per_page?: number;
  /** Audit logs page by cursor only, and the SDK asks for that itself, so this changes nothing. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  /** @deprecated A cursor page carries no total. */
  count?: boolean;
}

/** `?fields=` on a single-row read. */
export interface AuditLogFieldsParams {
  fields?: readonly AuditLogField[];
}

/** Workspace audit logs. Read-only, cursor-paginated. */
export class AuditLogs extends V2Resource<AuditLog, never, never> {
  protected path = "/workspaces/{slug}/audit-logs/";
  protected operations: Record<string, AnyOperationId> = {
    list: "audit_logs_list",
    retrieve: "audit_logs_retrieve",
  };

  /**
   * One page of `AuditLog` rows. Use `iterate` to follow pages automatically.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<AuditLogField, "all"> & keyof AuditLog>(
    slug: string,
    params: ListAuditLogsParams & { fields: readonly F[] }
  ): Promise<Page<Pick<AuditLog, F | "id">>>;
  /** One page of `AuditLog` rows. Use `iterate` to follow pages automatically. */
  list(slug: string, params?: ListAuditLogsParams): Promise<Page<AuditLog>>;
  list(slug: string, params?: ListAuditLogsParams): Promise<Page<AuditLog>> {
    return this.doList({ slug }, { ...params, paginate: params?.paginate ?? "cursor" });
  }

  /** Every audit log entry, following pages automatically. */
  iterate<F extends Exclude<AuditLogField, "all"> & keyof AuditLog>(
    slug: string,
    params: Omit<ListAuditLogsParams, "offset" | "count"> & { fields: readonly F[] }
  ): AsyncGenerator<Pick<AuditLog, F | "id">>;
  /** Every audit log entry, following pages automatically. */
  iterate(slug: string, params?: Omit<ListAuditLogsParams, "offset" | "count">): AsyncGenerator<AuditLog>;
  iterate(slug: string, params?: Omit<ListAuditLogsParams, "offset" | "count">): AsyncGenerator<AuditLog> {
    return this.doIterate({ slug }, { ...params, paginate: params?.paginate ?? "cursor" });
  }

  retrieve<F extends Exclude<AuditLogField, "all"> & keyof AuditLog>(
    slug: string,
    log: string,
    params: { fields: readonly F[] }
  ): Promise<Pick<AuditLog, F | "id">>;
  retrieve(slug: string, log: string, params?: AuditLogFieldsParams): Promise<AuditLog>;
  retrieve(slug: string, log: string, params?: AuditLogFieldsParams): Promise<AuditLog> {
    return this.doRetrieve({ slug, pk: log }, params as Record<string, unknown>);
  }
}
