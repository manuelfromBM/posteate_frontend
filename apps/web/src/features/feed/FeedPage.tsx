import Link from "next/link";

import { PostCard } from "@/features/posts";
import { EMPTY_SEARCH_STATE, searchHref } from "@/features/search";
import { FilterNotice } from "@/shared/ui/FilterNotice";

import { CommuneChips } from "./components/CommuneChips";
import { feedHref, type FeedState } from "./lib/feedState";
import { getFeedData } from "./server/getFeedData";
import styles from "./FeedPage.module.css";

// Roughly the first row of the grid.
const EAGER_IMAGES = 3;

interface FeedPageProps {
  state: FeedState;
}

export async function FeedPage({ state }: FeedPageProps) {
  const { posts, communes, rejected } = await getFeedData(state);
  const selected = communes.filter((c) => state.communes.includes(c.slug));
  const scope = selected.length > 0 ? selected.map((c) => c.name).join(", ") : "tu zona";

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <h1 className={styles.heading}>
          Lo nuevo en <span className={styles.highlight}>tu zona</span>
        </h1>
        <p className={styles.lead}>
          Arriendos, empleos, servicios, eventos y más. Elige tus comunas para ver lo que te queda
          cerca.
        </p>
      </section>

      <CommuneChips communes={communes} state={state} />

      <section className={styles.feed} aria-labelledby="feed-heading">
        <div className={styles.feedHeader}>
          <h2 id="feed-heading" className={styles.feedTitle}>
            Publicaciones en {scope}
          </h2>
          <Link
            href={searchHref({ ...EMPTY_SEARCH_STATE, communes: state.communes })}
            className={styles.searchLink}
          >
            Buscar algo específico
          </Link>
        </div>

        {rejected ? (
          <FilterNotice resetHref={feedHref(state, { communes: [] })} />
        ) : posts.items.length > 0 ? (
          <ul className={styles.list}>
            {posts.items.map((post, index) => (
              <li key={post.id}>
                <PostCard post={post} eager={!state.cursor && index < EAGER_IMAGES} />
              </li>
            ))}
          </ul>
        ) : (
          <div className={styles.empty}>
            <h3 className={styles.emptyTitle}>Todavía no hay publicaciones aquí</h3>
            <p className={styles.emptyText}>Prueba sumando otras comunas cercanas.</p>
            {state.communes.length > 0 && (
              <Link href={feedHref(state, { communes: [] })} className={styles.reset}>
                Ver todas las comunas
              </Link>
            )}
          </div>
        )}

        {/* Cursor pagination: an explicit "next" link, never an endless scroll. */}
        {(posts.nextCursor || state.cursor) && (
          <nav className={styles.pagination} aria-label="Paginación">
            {state.cursor && (
              <Link href={feedHref(state)} className={styles.back}>
                Volver al inicio
              </Link>
            )}
            {posts.nextCursor && (
              <Link href={feedHref(state, { cursor: posts.nextCursor })} className={styles.more}>
                Ver más publicaciones
              </Link>
            )}
          </nav>
        )}
      </section>
    </main>
  );
}
