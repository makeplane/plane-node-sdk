/** The OAuth app behind the token, when there is one. */
export interface WhoAmIApplication {
  id: string;
  name: string;
  slug: string;
}

export type PrincipalKind = "oauth" | "api_key" | "other";

/** The calling principal, returned by `GET /users/me/`. Every field is required (no `?fields=` support). */
export interface WhoAmI {
  id: string;
  display_name: string;
  email: string;
  principal_kind: PrincipalKind;
  scopes: string[];
  application?: WhoAmIApplication | null;
  avatar?: string | null;
  avatar_url?: string | null;
  first_name?: string;
  last_name?: string;
  on_behalf_of_user?: boolean;
}
