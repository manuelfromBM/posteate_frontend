// The feed state lives in the URL, like the search, so a filtered feed can be shared.
// Viewing needs no account, so the communes come from the visitor's selection.
// URL shape: /?commune=melipilla,talagante&cursor=...

export type RawFeedParams = Record<string, string | string[] | undefined>;

export const FEED_PATH = "/";

export interface FeedState {
  communes: string[];
  cursor?: string;
}

const first = (value: string | string[] | undefined): string | undefined =>
  Array.isArray(value) ? value[0] : value;

export function parseFeedState(params: RawFeedParams): FeedState {
  return {
    communes: (first(params.commune) ?? "").split(",").filter(Boolean),
    cursor: first(params.cursor) || undefined,
  };
}

// Any change other than the cursor itself starts again from the first page.
export function feedHref(state: FeedState, changes: Partial<FeedState> = {}): string {
  const next: FeedState = { ...state, cursor: undefined, ...changes };
  const params = new URLSearchParams();
  if (next.communes.length > 0) params.set("commune", next.communes.join(","));
  if (next.cursor) params.set("cursor", next.cursor);
  const qs = params.toString();
  return qs ? `${FEED_PATH}?${qs}` : FEED_PATH;
}

export const toggleCommune = (communes: string[], slug: string): string[] =>
  communes.includes(slug) ? communes.filter((c) => c !== slug) : [...communes, slug];
