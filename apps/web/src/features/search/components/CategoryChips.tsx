"use client";

import type { Category } from "@/domain";

import { useSearchNavigation } from "../hooks/useSearchNavigation";
import { searchHref, toggleValue, type SearchState } from "../lib/searchState";
import styles from "./CategoryChips.module.css";

interface CategoryChipsProps {
  categories: Category[];
  state: SearchState;
}

// Multi-select: each chip toggles its category; "Todo" clears the selection.
// Buttons rather than links, so crawlers do not follow every combination.
export function CategoryChips({ categories, state }: CategoryChipsProps) {
  const { navigate } = useSearchNavigation();

  return (
    <div role="group" aria-label="Categorías" className={styles.scroller}>
      <ul className={styles.list}>
        <li>
          <button
            type="button"
            className={styles.chip}
            aria-pressed={state.categories.length === 0}
            data-active={state.categories.length === 0 || undefined}
            onClick={() => navigate(searchHref(state, { categories: [] }))}
          >
            Todo
          </button>
        </li>
        {categories.map((category) => {
          const active = state.categories.includes(category.slug);
          return (
            <li key={category.id}>
              <button
                type="button"
                className={styles.chip}
                aria-pressed={active}
                data-active={active || undefined}
                onClick={() =>
                  navigate(
                    searchHref(state, {
                      categories: toggleValue(state.categories, category.slug),
                    }),
                  )
                }
              >
                {category.name}
                {category.status === "proposed" && <span className={styles.badge}>nueva</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
