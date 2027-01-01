import { Page } from "../../models/v2/common";
import { WorkItem } from "../../models/v2/WorkItem";
import { WorkItemCount, WorkItemSearchRequest, WorkItemSearchResponse } from "../../models/v2/WorkspaceWorkItemQuery";
import { UpdateWorkItemSubscribers, WorkItemSubscribers } from "../../models/v2/WorkItemSubscriber";
import { ORDER_BY, WorkItemExpand, WorkItemField } from "./generated/constants";
import { AnyOperationId, V2Resource } from "./kernel/resource";
import { ListWorkItemsParams, WorkItemDetailField, WorkItemFilters, WorkItemShapeParams } from "./WorkItems";

/** `?fields=`/`?expand=` on a search. */
export interface WorkspaceWorkItemShapeParams {
  fields?: readonly WorkItemField[];
  expand?: readonly WorkItemExpand[];
}

export type WorkspaceWorkItemOrderBy = (typeof ORDER_BY)["workspace_work_items_list"][number];

/** The project list's params, less the sort by `milestone_linked_at`, which only that list offers. */
export interface ListWorkspaceWorkItemsParams extends Omit<ListWorkItemsParams, "order_by"> {
  order_by?: WorkspaceWorkItemOrderBy;
}

/** What `WorkspaceWorkItems.count` can group by. */
export type WorkItemGroupBy =
  | "assignees__id"
  | "created_by"
  | "cycle_id"
  | "issue_module__module_id"
  | "labels__id"
  | "milestone_id"
  | "priority"
  | "project_id"
  | "release_work_items__release_id"
  | "start_date"
  | "state__group"
  | "state_id"
  | "target_date"
  | "type_id";

export interface CountWorkspaceWorkItemsParams extends WorkItemFilters {
  group_by?: WorkItemGroupBy;
  /** A second grouping inside each group; needs `group_by`. */
  sub_group_by?: WorkItemGroupBy;
}

/** Every work item across every project the caller can see: `list`, `count`, `search` and the by-identifier reads/writes — everything else stays on `Project.workItems`. */
export class WorkspaceWorkItems extends V2Resource<WorkItem, never, never> {
  protected path = "/workspaces/{slug}/work-items/";
  // The readable-key route is a template of its own, not `{pk}` on the collection: the
  // key is composite (`ENG-12`) and the server resolves it, so `urlFor` builds this one.
  protected extraPaths = {
    retrieveByIdentifier: "/workspaces/{slug}/work-items/{identifier}/",
    retrieveSubscribersByIdentifier: "/workspaces/{slug}/work-items/{identifier}/subscribers/",
    updateSubscribersByIdentifier: "/workspaces/{slug}/work-items/{identifier}/subscribers/",
  };
  protected operations: Record<string, AnyOperationId> = {
    list: "workspace_work_items_list",
    count: "workspace_work_items_count",
    search: "workspace_work_items_search",
    retrieveByIdentifier: "work_items_retrieve_by_identifier",
    retrieveSubscribersByIdentifier: "work_items_subscribers_retrieve_by_identifier",
    updateSubscribersByIdentifier: "work_items_subscribers_partial_update_by_identifier",
  };

  /**
   * One page of `WorkItem` rows. Use `iterate` to follow pages automatically.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<WorkItemField, "all"> & keyof WorkItem>(
    slug: string,
    params: ListWorkspaceWorkItemsParams & { fields: readonly F[] }
  ): Promise<Page<Pick<WorkItem, F | "id">>>;
  /** One page of `WorkItem` rows. Use `iterate` to follow pages automatically. */
  list(slug: string, params?: ListWorkspaceWorkItemsParams): Promise<Page<WorkItem>>;
  list(slug: string, params?: ListWorkspaceWorkItemsParams): Promise<Page<WorkItem>> {
    return this.doList({ slug }, params as Record<string, unknown>);
  }

  /** Every work item in the workspace, following pages automatically. */
  iterate<F extends Exclude<WorkItemField, "all"> & keyof WorkItem>(
    slug: string,
    params: Omit<ListWorkspaceWorkItemsParams, "offset" | "count"> & { fields: readonly F[] }
  ): AsyncGenerator<Pick<WorkItem, F | "id">>;
  /** Every work item in the workspace, following pages automatically. */
  iterate(slug: string, params?: Omit<ListWorkspaceWorkItemsParams, "offset" | "count">): AsyncGenerator<WorkItem>;
  iterate(slug: string, params?: Omit<ListWorkspaceWorkItemsParams, "offset" | "count">): AsyncGenerator<WorkItem> {
    return this.doIterate({ slug }, params as Record<string, unknown>);
  }

  /** Count the active work items you can see, in total and for each group when `group_by` is set. */
  count(slug: string, params?: CountWorkspaceWorkItemsParams): Promise<WorkItemCount> {
    return this.doCustomAction<WorkItemCount>("count", {
      method: "GET",
      pathParams: { slug },
      params: params as Record<string, unknown>,
      onCollection: true,
    });
  }

  /**
   * Search the active work items you can see. Not paginated: `limit` bounds the answer and
   * `has_more` says it was cut. Use `list` with `search` to walk every match.
   */
  search<F extends Exclude<WorkItemField, "all"> & keyof WorkItem>(
    slug: string,
    data: WorkItemSearchRequest,
    params: WorkspaceWorkItemShapeParams & { fields: readonly F[] }
  ): Promise<WorkItemSearchResponse<Pick<WorkItem, F | "id">>>;
  /**
   * Search the active work items you can see. Not paginated: `limit` bounds the answer and
   * `has_more` says it was cut. Use `list` with `search` to walk every match.
   */
  search(
    slug: string,
    data: WorkItemSearchRequest,
    params?: WorkspaceWorkItemShapeParams
  ): Promise<WorkItemSearchResponse>;
  search(
    slug: string,
    data: WorkItemSearchRequest,
    params?: WorkspaceWorkItemShapeParams
  ): Promise<WorkItemSearchResponse> {
    return this.doCustomAction<WorkItemSearchResponse>("search", {
      pathParams: { slug },
      data,
      params: params as Record<string, unknown>,
      onCollection: true,
    });
  }

  /** Look a work item up by its composite human key (`ENG-12`), not its id. */
  retrieveByIdentifier<F extends Exclude<WorkItemDetailField, "all"> & keyof WorkItem>(
    slug: string,
    identifier: string,
    params: WorkItemShapeParams & { fields: readonly F[] }
  ): Promise<Pick<WorkItem, F | "id">>;
  /** Look a work item up by its composite human key (`ENG-12`), not its id. */
  retrieveByIdentifier(slug: string, identifier: string, params?: WorkItemShapeParams): Promise<WorkItem>;
  retrieveByIdentifier(slug: string, identifier: string, params?: WorkItemShapeParams): Promise<WorkItem> {
    return this.doRetrieveAt(
      this.urlFor("retrieveByIdentifier", { slug, identifier }),
      "retrieveByIdentifier",
      params as Record<string, unknown>
    );
  }

  /** `WorkItemSubscribersResource.retrieve` for a work item addressed by its key (`ENG-12`) or id. */
  retrieveSubscribersByIdentifier(slug: string, identifier: string): Promise<WorkItemSubscribers> {
    return this.doRetrieveSingleton({ slug, identifier }, "retrieveSubscribersByIdentifier");
  }

  /** `WorkItemSubscribersResource.update` for a work item addressed by its key (`ENG-12`) or id. */
  updateSubscribersByIdentifier(
    slug: string,
    identifier: string,
    data: UpdateWorkItemSubscribers
  ): Promise<WorkItemSubscribers> {
    return this.doUpdateSingleton(data, { slug, identifier }, "updateSubscribersByIdentifier");
  }
}
