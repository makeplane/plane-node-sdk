/**
 * Internal wire shapes behind `V2Resource.doBridge` — the one `{add}`/`{remove}` -> `{added}`/`{removed}` contract every
 * membership bridge (cycle/module/milestone/customer/release/initiative work items, initiative projects, release/initiative
 * labels, collection members/pages) shares. Not exported from the package: callers see `add(...)`/`remove(...)` -> `string[]`.
 */
export interface BridgeRequest<TItem = string> {
  add?: TItem[];
  remove?: TItem[];
}

/**
 * The ids the server reports. `removed` holds what was there to remove; `added` leaves out an id that was already in on
 * most routes, but not on collection pages and page labels.
 */
export interface BridgeResponse {
  added?: string[];
  removed?: string[];
}
