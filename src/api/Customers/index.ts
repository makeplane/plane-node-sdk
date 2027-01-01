import { BaseResource } from "../BaseResource";
import { Configuration } from "../../Configuration";
import {
  Customer,
  CreateCustomer,
  UpdateCustomer,
  ListCustomersParams,
  LinkIssuesToCustomerResponse,
} from "../../models/Customer";
import { Properties } from "./Properties";
import { Requests } from "./Requests";
import { PaginatedResponse } from "../../models/common";
import { PlaneError } from "../../errors";

/**
 * Customers API resource
 * Handles basic customer operations
 * Note: Based on the API documentation, this handles customer-level operations
 */
export class Customers extends BaseResource {
  public properties: Properties;
  public requests: Requests;

  constructor(config: Configuration) {
    super(config);
    this.properties = new Properties(config);
    this.requests = new Requests(config);
  }

  /**
   * Create a new customer
   */
  async create(workspaceSlug: string, createCustomer: CreateCustomer): Promise<Customer> {
    return this.post<Customer>(`/workspaces/${workspaceSlug}/customers/`, createCustomer);
  }

  /**
   * Retrieve a customer by ID
   */
  async retrieve(workspaceSlug: string, customerId: string): Promise<Customer> {
    return this.get<Customer>(`/workspaces/${workspaceSlug}/customers/${customerId}/`);
  }

  /**
   * Update a customer
   */
  async update(workspaceSlug: string, customerId: string, updateCustomer: UpdateCustomer): Promise<Customer> {
    return this.patch<Customer>(`/workspaces/${workspaceSlug}/customers/${customerId}/`, updateCustomer);
  }

  /**
   * Delete a customer
   */
  async delete(workspaceSlug: string, customerId: string): Promise<void> {
    return this.httpDelete(`/workspaces/${workspaceSlug}/customers/${customerId}/`);
  }

  /**
   * Delete a customer addressed by its external reference
   * (external_source + external_id query params) instead of its id.
   * Deleting by an external reference that matches nothing succeeds silently.
   */
  async deleteByExternalId(workspaceSlug: string, externalSource: string, externalId: string): Promise<void> {
    return this.httpDelete(`/workspaces/${workspaceSlug}/customers/`, undefined, {
      external_source: externalSource,
      external_id: externalId,
    });
  }

  /**
   * List customers with optional filtering
   */
  async list(workspaceSlug: string, params?: ListCustomersParams): Promise<PaginatedResponse<Customer>> {
    return this.get<PaginatedResponse<Customer>>(`/workspaces/${workspaceSlug}/customers/`, params);
  }

  // ===== CUSTOMER ISSUES API METHODS =====

  /**
   * List customer issues, optionally only those of one request or those matching a search
   */
  async listCustomerIssues(
    workspaceSlug: string,
    customerId: string,
    params?: { search?: string; customer_request_id?: string }
  ): Promise<any[]> {
    return this.get<any[]>(`/workspaces/${workspaceSlug}/customers/${customerId}/issues/`, params);
  }

  /**
   * Link issues to customer, or to one of the customer's requests
   */
  async linkIssuesToCustomer(
    workspaceSlug: string,
    customerId: string,
    issueIds: string[],
    params?: { customer_request_id: string }
  ): Promise<LinkIssuesToCustomerResponse> {
    return this.post<LinkIssuesToCustomerResponse>(
      `/workspaces/${workspaceSlug}/customers/${customerId}/issues/`,
      { issue_ids: issueIds },
      params
    );
  }

  /**
   * Unlink issue from customer. This removes every link between the two, the ones made through a
   * request included; `customer_request_id` removes only that request's.
   */
  async unlinkIssueFromCustomer(
    workspaceSlug: string,
    customerId: string,
    issueId: string,
    params?: { customer_request_id: string }
  ): Promise<void> {
    // The API takes a missing or empty id for none at all, and would remove every link.
    if (params && !params.customer_request_id) throw new PlaneError("customer_request_id is empty.");
    return this.httpDelete(
      `/workspaces/${workspaceSlug}/customers/${customerId}/issues/${issueId}/`,
      undefined,
      params && { customer_request_id: params.customer_request_id }
    );
  }
}
