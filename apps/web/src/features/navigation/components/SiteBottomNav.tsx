import { FEED_ITEM, PUBLISH_ITEM, SEARCH_ITEM } from "../lib/navItems";
import { BottomNav } from "./BottomNav";

// Server Component: reads the nav items (which import other features) and hands
// them to the client tab bar. Render it last in <body>, so its spacer sits
// after the page content.
export function SiteBottomNav() {
  return <BottomNav feed={FEED_ITEM} search={SEARCH_ITEM} publish={PUBLISH_ITEM} />;
}
