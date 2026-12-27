"use client";

import {
  MAX_SELECTED_COMMUNES,
  isCommuneLimitReached,
  toggleCommune,
  type Commune,
} from "@/domain";
import { useUrlNavigation } from "@/shared/hooks/useUrlNavigation";

import { feedHref, type FeedState } from "../lib/feedState";
import styles from "./CommuneChips.module.css";

interface CommuneChipsProps {
  communes: Commune[];
  state: FeedState;
}

// Multi-select toggle buttons; "Todas" clears the selection. Buttons rather than
// links, so crawlers do not follow every combination of communes. The selection
// still lives in the URL, so a filtered feed can be shared.
export function CommuneChips({ communes, state }: CommuneChipsProps) {
  const { navigate } = useUrlNavigation();
  const atLimit = isCommuneLimitReached(state.communes);

  return (
    <div>
      <div role="group" aria-label="Comunas" className={styles.scroller}>
        <ul className={styles.list}>
          <li>
            <button
              type="button"
              className={styles.chip}
              aria-pressed={state.communes.length === 0}
              data-active={state.communes.length === 0 || undefined}
              onClick={() => navigate(feedHref(state, { communes: [] }))}
            >
              Todas
            </button>
          </li>
          {communes.map((commune) => {
            const active = state.communes.includes(commune.slug);
            return (
              <li key={commune.id}>
                <button
                  type="button"
                  className={styles.chip}
                  aria-pressed={active}
                  data-active={active || undefined}
                  disabled={!active && atLimit}
                  onClick={() =>
                    navigate(
                      feedHref(state, { communes: toggleCommune(state.communes, commune.slug) }),
                    )
                  }
                >
                  {commune.name}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <p className={styles.limit} aria-live="polite">
        {atLimit ? `Máximo ${MAX_SELECTED_COMMUNES} comunas` : ""}
      </p>
    </div>
  );
}
