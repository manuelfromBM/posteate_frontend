import { CalendarDays, Clock, MapPin } from "lucide-react";
import type { FieldSchema } from "@/lib/types/field-schema";
import type { AttributeValue } from "@/lib/types/post";
import { CATEGORY_ICONS } from "@/features/post-form/category-icons";
import { formatAttributeValue, formatDate } from "@/lib/format/attribute";
import { ContactCard } from "./ContactCard";
import type { PostDetailData } from "./load-post-detail";
import { PostGallery } from "./PostGallery";
import styles from "./PostDetail.module.css";

function AttributeContent({ field, value }: { field: FieldSchema; value: AttributeValue }) {
  // User-supplied: only link what is really a web address.
  if (field.kind === "url" && typeof value === "string" && /^https?:\/\//i.test(value)) {
    return (
      <a href={value} target="_blank" rel="noopener noreferrer nofollow" className={styles.link}>
        {value}
      </a>
    );
  }
  return formatAttributeValue(field, value);
}

export function PostDetail({ post, category, subcategory, fields, locationLabel }: PostDetailData) {
  const CategoryIcon = CATEGORY_ICONS[category?.icon ?? "tag"];

  const answered = fields.flatMap((field) => {
    const value = post.attributes[field.key];
    return value === undefined || value === "" ? [] : [{ field, value }];
  });
  // The amount of money (price, salary...) is the headline, not one more row.
  const amount = answered.find(({ field }) => field.kind === "currency");
  const details = answered.filter((item) => item !== amount);

  return (
    <main className={styles.page}>
      <article className={styles.layout}>
        <div className={styles.main}>
          <section className={styles.card}>
            {post.imageUrls.length > 0 ? (
              <PostGallery imageUrls={post.imageUrls} title={post.title} />
            ) : (
              <div className={styles.noPhotos}>
                <CategoryIcon size={40} aria-hidden />
                <span>Sin fotos</span>
              </div>
            )}

            <div className={styles.header}>
              {category && (
                <span className={styles.badge}>
                  {[category.name, subcategory?.name].filter(Boolean).join(" · ")}
                </span>
              )}
              <h1 className={styles.title}>{post.title}</h1>
              {amount && (
                <p className={styles.amount}>
                  {formatAttributeValue(amount.field, amount.value)}
                  {amount.field.key !== "precio" && (
                    <span className={styles.amountLabel}>{amount.field.label}</span>
                  )}
                </p>
              )}
              <ul className={styles.meta}>
                {locationLabel && (
                  <li>
                    <MapPin size={15} aria-hidden />
                    {locationLabel}
                  </li>
                )}
                <li>
                  <CalendarDays size={15} aria-hidden />
                  Publicado el {formatDate(post.createdAt)}
                </li>
                <li>
                  <Clock size={15} aria-hidden />
                  Vigente hasta el {formatDate(post.expiresAt)}
                </li>
              </ul>
            </div>
          </section>

          <section className={styles.card}>
            <h2 className={styles.sectionTitle}>Descripción</h2>
            <p className={styles.description}>{post.description}</p>
          </section>

          {details.length > 0 && (
            <section className={styles.card}>
              <h2 className={styles.sectionTitle}>Detalles</h2>
              <dl>
                {details.map(({ field, value }) => (
                  <div key={field.key} className={styles.row}>
                    <dt>{field.label}</dt>
                    <dd>
                      <AttributeContent field={field} value={value} />
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>

        <aside className={styles.aside}>
          <ContactCard contact={post.contact} postTitle={post.title} />
        </aside>
      </article>
    </main>
  );
}
