import Link from "next/link";

import type { Commune } from "@/domain";
import { VisuallyHidden } from "@/shared/ui/VisuallyHidden";

import { feedHref, toggleCommune, type FeedState } from "../lib/feedState";
import styles from "./CommuneChips.module.css";

interface CommuneChipsProps {
  communes: Commune[];
  state: FeedState;
}

// Multi-select with plain links, so it works without JavaScript and every
// selection has its own URL. "Todas" clears the selection.
export function CommuneChips({ communes, state }: CommuneChipsProps) {
  return (
    <nav aria-label="Comunas" className={styles.scroller}>
      <ul className={styles.list}>
        <li>
          <Link
            href={feedHref(state, { communes: [] })}
            className={styles.chip}
            data-active={state.communes.length === 0 || undefined}
            scroll={false}
          >
            Todas
          </Link>
        </li>
        {communes.map((commune) => {
          const active = state.communes.includes(commune.slug);
          return (
            <li key={commune.id}>
              <Link
                href={feedHref(state, { communes: toggleCommune(state.communes, commune.slug) })}
                className={styles.chip}
                data-active={active || undefined}
                scroll={false}
              >
                {commune.name}
                {active && <VisuallyHidden> (seleccionada)</VisuallyHidden>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
