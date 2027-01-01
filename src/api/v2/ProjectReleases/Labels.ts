import { Page } from "../../../models/v2/common";
import { ReleaseLabel } from "../../../models/v2/ReleaseLabel";
import { FIELDS } from "../generated/constants";
import { AnyOperationId, V2Resource } from "../kernel/resource";

export type ProjectReleaseLabelField = (typeof FIELDS)["project_releases_labels_list"][number];

export interface ListProjectReleaseLabelsParams {
  fields?: readonly ProjectReleaseLabelField[];
  offset?: number;
  per_page?: number;
  /** Set to `"cursor"` to opt into the cursor envelope — see `ListStatesParams.paginate`. */
  paginate?: "cursor";
  /** Resume a cursor-paginated walk from a `next_cursor` an earlier page answered with. */
  cursor?: string;
  count?: boolean;
}

/**
 * Labels on a project's release, reached as
 * `v2.workspaces.projects.releases.labels.list(slug, project, release)`. The label definitions are
 * `v2.workspaces.releases.labels`.
 */
export class ProjectReleaseLabels extends V2Resource<ReleaseLabel, never, never> {
  protected path = "/workspaces/{slug}/projects/{project_id}/releases/{release_id}/labels/";
  protected operations: Record<string, AnyOperationId> = {
    list: "project_releases_labels_list",
    // One operation, two verbs — see `CycleWorkItems.operations`.
    add: "project_releases_labels",
    remove: "project_releases_labels",
  };

  /**
   * One page of the labels on the release. Use `iterate` to follow pages automatically.
   *
   * @remarks The row shape returned when `fields` is a literal tuple. `id` is always present.
   */
  list<F extends Exclude<ProjectReleaseLabelField, "all"> & keyof ReleaseLabel>(
    slug: string,
    project: string,
    release: string,
    params: ListProjectReleaseLabelsParams & { fields: readonly F[] }
  ): Promise<Page<Pick<ReleaseLabel, F | "id">>>;
  /** One page of the labels on the release. Use `iterate` to follow pages automatically. */
  list(
    slug: string,
    project: string,
    release: string,
    params?: ListProjectReleaseLabelsParams
  ): Promise<Page<ReleaseLabel>>;
  list(
    slug: string,
    project: string,
    release: string,
    params?: ListProjectReleaseLabelsParams
  ): Promise<Page<ReleaseLabel>> {
    return this.doList({ slug, project_id: project, release_id: release }, params as Record<string, unknown>);
  }

  /** Every label on the release, following pages automatically. */
  iterate<F extends Exclude<ProjectReleaseLabelField, "all"> & keyof ReleaseLabel>(
    slug: string,
    project: string,
    release: string,
    params: Omit<ListProjectReleaseLabelsParams, "offset" | "count"> & { fields: readonly F[] }
  ): AsyncGenerator<Pick<ReleaseLabel, F | "id">>;
  /** Every label on the release, following pages automatically. */
  iterate(
    slug: string,
    project: string,
    release: string,
    params?: Omit<ListProjectReleaseLabelsParams, "offset" | "count">
  ): AsyncGenerator<ReleaseLabel>;
  iterate(
    slug: string,
    project: string,
    release: string,
    params?: Omit<ListProjectReleaseLabelsParams, "offset" | "count">
  ): AsyncGenerator<ReleaseLabel> {
    return this.doIterate({ slug, project_id: project, release_id: release }, params as Record<string, unknown>);
  }

  /** Put labels on the release (1..100 ids): the ones all projects share, or this project's own. Resolves to their ids, the ones that were already on it included. */
  add(slug: string, project: string, release: string, labelIds: readonly string[]): Promise<string[]> {
    return this.doBridge("add", labelIds, { slug, project_id: project, release_id: release });
  }

  /** Take labels off the release (1..100 ids); the definitions stay. Resolves to the ids actually removed. */
  remove(slug: string, project: string, release: string, labelIds: readonly string[]): Promise<string[]> {
    return this.doBridge("remove", labelIds, { slug, project_id: project, release_id: release });
  }
}
