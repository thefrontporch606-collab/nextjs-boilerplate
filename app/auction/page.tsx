import type { Metadata } from "next";
import Link from "next/link";
import { SponsorMarquee, type Sponsor } from "./SponsorMarquee";
import { LotCard, slots } from "./LotCard";
import styles from "./auction.module.css";

export const metadata: Metadata = {
  title: "Helping Heroes Charity Auction",
  robots: { index: false, follow: false },
};

const sponsors: Sponsor[] = [{ name: "Clark Beverage Group, Inc.", logo: "/auction/sponsors/clark-beverage-group.webp" }];

export default function AuctionPage() {
  return (
    <main className={styles.page}>
      <SponsorMarquee sponsors={sponsors} />
      <section className={styles.preview} aria-labelledby="auction-title">
        <p>The Front Porch · Online auction</p>
        <h1 id="auction-title">Helping Heroes Charity Auction</h1>
        <p>Coming soon. Bidding and registration are not open yet.</p>
      </section>
      <section className={styles.catalog} aria-labelledby="lot-heading">
        <header className={styles.catalogHeading}><h2 id="lot-heading">Auction lots</h2><span>25 slots</span></header>
        <ol className={styles.lotGrid}>
          {slots.map(slot => <li key={slot}><LotCard slot={slot} /></li>)}
        </ol>
      </section>
      <footer className={styles.auctionFooter}>
        <Link href="/">Back to The Front Porch</Link>
      </footer>
    </main>
  );
}

