import { ReleaseChangelog, UpdateReleaseChangelog } from "../../../models/v2/ReleaseChangelog";
import { AnyOperationId, V2Resource } from "../kernel/resource";

/** The changelog of a project's release, reached as `v2.workspaces.projects.releases.changelog.retrieve(slug, project, release)`. A singleton: `GET` auto-creates it empty. */
export class ProjectReleaseChangelog extends V2Resource<ReleaseChangelog, never, UpdateReleaseChangelog> {
  protected path = "/workspaces/{slug}/projects/{project_id}/releases/{release_id}/changelog/";
  protected operations: Record<string, AnyOperationId> = {
    retrieve: "project_releases_changelog_retrieve",
    update: "project_releases_changelog_partial_update",
  };

  /** Get (or auto-create empty) the changelog for this release. */
  retrieve(slug: string, project: string, release: string): Promise<ReleaseChangelog> {
    return this.doRetrieveSingleton<ReleaseChangelog>({ slug, project_id: project, release_id: release });
  }

  /** Update the changelog body for this release. */
  update(slug: string, project: string, release: string, data: UpdateReleaseChangelog): Promise<ReleaseChangelog> {
    return this.doUpdateSingleton<ReleaseChangelog>(data, { slug, project_id: project, release_id: release });
  }
}
