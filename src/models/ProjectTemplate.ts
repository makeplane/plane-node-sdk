import { BaseModel } from "./common";

/**
 * Project template model interfaces
 */
export interface WorkItemTemplate extends BaseModel {
  name: string;
  short_description?: string;
  description?: Record<string, unknown> | string;
  description_html?: string;
  template_data?: Record<string, unknown>;
  template_type?: string;
  project: string;
  workspace: string;
}

export type CreateWorkItemTemplate = Pick<
  WorkItemTemplate,
  "name" | "short_description" | "description" | "description_html" | "template_data"
>;

export type UpdateWorkItemTemplate = Partial<CreateWorkItemTemplate>;

export interface PageTemplate extends BaseModel {
  name: string;
  short_description?: string;
  description?: Record<string, unknown> | string;
  description_html?: string;
  template_data?: Record<string, unknown>;
  template_type?: string;
  page_count?: number;
  project: string;
  workspace: string;
}

export type CreatePageTemplate = Pick<
  PageTemplate,
  "name" | "short_description" | "description" | "description_html" | "template_data"
>;

/** An update that carries `template_data` is refused: a page template's content is not editable this way. */
export type UpdatePageTemplate = Partial<Omit<CreatePageTemplate, "template_data">>;
