import { Mail, MessageCircle, Phone } from "lucide-react";
import type { PostContact } from "@/lib/types/post";
import styles from "./PostDetail.module.css";

/** wa.me needs the country code; a bare 9-digit number is a Chilean one. */
function toWhatsAppNumber(value: string): string {
  const digits = value.replace(/\D/g, "");
  return digits.length === 9 ? `56${digits}` : digits;
}

function contactAction(contact: PostContact, postTitle: string) {
  switch (contact.method) {
    case "whatsapp": {
      const text = encodeURIComponent(`Hola, vi tu publicación "${postTitle}" en Posteate.`);
      return {
        href: `https://wa.me/${toWhatsAppNumber(contact.value)}?text=${text}`,
        label: "Escribir por WhatsApp",
        Icon: MessageCircle,
      };
    }
    case "llamada":
      return { href: `tel:${contact.value}`, label: "Llamar", Icon: Phone };
    case "correo":
      return {
        href: `mailto:${contact.value}?subject=${encodeURIComponent(postTitle)}`,
        label: "Enviar correo",
        Icon: Mail,
      };
    case "otro":
      return undefined;
  }
}

export function ContactCard({ contact, postTitle }: { contact?: PostContact; postTitle: string }) {
  const action = contact && contactAction(contact, postTitle);

  return (
    <section className={styles.card}>
      <h2 className={styles.sectionTitle}>Contacto</h2>
      {contact ? (
        <p className={styles.contactValue}>{contact.value}</p>
      ) : (
        <p className={styles.muted}>Esta publicación no tiene datos de contacto.</p>
      )}
      {action && (
        <a
          href={action.href}
          className={styles.contactButton}
          {...(contact.method === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          <action.Icon size={18} aria-hidden />
          {action.label}
        </a>
      )}
    </section>
  );
}
