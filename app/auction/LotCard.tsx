/* Blob URLs are used only in the browser-local staff draft preview. */
/* eslint-disable @next/next/no-img-element */
import styles from "./auction.module.css";

export const slots = Array.from({ length: 25 }, (_, index) => index + 1);
export const isFeatured = (slot: number) => (slot - 1) % 3 === 0;

export type LotDraft = { slot: number; title: string; description: string; startingBidCents: number; photo?: Blob; photoAlt: string };
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function LotCard({ slot, draft, photoUrl }: { slot: number; draft?: LotDraft; photoUrl?: string }) {
  const featured = isFeatured(slot);
  return (
    <article className={styles.lotCard} data-featured={featured}>
      <div className={styles.lotMedia}>
        {photoUrl ? <img src={photoUrl} alt={draft?.photoAlt ?? ""} /> : (
          <svg aria-hidden="true" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
            <rect x="3.5" y="3.5" width="17" height="17" rx="2" /><circle cx="9" cy="9" r="1.5" /><path d="m4 17 5-4 3 2 4-4 4 4" />
          </svg>
        )}
      </div>
      <div className={styles.lotInfo}>
        <div className={styles.lotKicker}><span>Lot {String(slot).padStart(2, "0")}</span>{featured && <span>Featured</span>}</div>
        <h3>{draft?.title || "Coming soon"}</h3>
        <p>{draft ? `Opening bid: ${dollars.format(draft.startingBidCents / 100)}` : "Details to come"}</p>
      </div>
    </article>
  );
}

