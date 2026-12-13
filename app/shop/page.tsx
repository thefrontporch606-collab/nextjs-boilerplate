import type { Metadata } from "next";
import Link from "next/link";
import styles from "../auction/auction.module.css";

export const metadata: Metadata = {
  title: "Shop",
  robots: { index: false, follow: true },
};

export default function ShopPage() {
  return (
    <main className={styles.page}>
      <section className={styles.preview} aria-labelledby="shop-title">
        <p>The Front Porch</p>
        <h1 id="shop-title">The shop is coming soon</h1>
        <p>In the meantime, <Link href="/auction">take a look at the Helping Heroes Charity Auction preview</Link>.</p>
      </section>
    </main>
  );
}
