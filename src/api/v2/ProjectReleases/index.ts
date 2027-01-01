import { V2Transport } from "../kernel/transport";
import { ProjectReleaseChangelog } from "./Changelog";
import { ProjectReleaseLabels } from "./Labels";
import { ProjectReleaseWorkItems } from "./WorkItems";

/**
 * What hangs off a release that belongs to one project: its work items, labels and changelog.
 *
 * A grouping node, not a resource: the API has no project-scoped release collection, so the
 * releases themselves stay at `v2.workspaces.releases`. It consumes no path id of its own, so it is
 * not a navigation property on a fetched project.
 */
export class ProjectReleases {
  public workItems: ProjectReleaseWorkItems;
  public labels: ProjectReleaseLabels;
  public changelog: ProjectReleaseChangelog;

  constructor(transport: V2Transport) {
    this.workItems = new ProjectReleaseWorkItems(transport);
    this.labels = new ProjectReleaseLabels(transport);
    this.changelog = new ProjectReleaseChangelog(transport);
  }
}

export { ProjectReleaseChangelog } from "./Changelog";
export { ProjectReleaseLabels } from "./Labels";
export type { ListProjectReleaseLabelsParams, ProjectReleaseLabelField } from "./Labels";
export { ProjectReleaseWorkItems } from "./WorkItems";
export type {
  ListProjectReleaseWorkItemsParams,
  ProjectReleaseWorkItemExpand,
  ProjectReleaseWorkItemField,
} from "./WorkItems";
