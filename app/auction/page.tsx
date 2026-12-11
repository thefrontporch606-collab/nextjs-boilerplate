import type { Metadata } from "next";
import { SponsorMarquee, type Sponsor } from "./SponsorMarquee";
import styles from "./auction.module.css";

export const metadata: Metadata = {
  title: "Helping Heroes Charity Auction",
  robots: { index: false, follow: false },
};

// Add confirmed sponsors and their original logo assets here.
const sponsors: Sponsor[] = [];

export default function AuctionPage() {
  return (
    <main className={styles.page}>
      <SponsorMarquee sponsors={sponsors} />
      <section className={styles.preview} aria-labelledby="auction-title">
        <p>The Front Porch</p>
        <h1 id="auction-title">Helping Heroes Charity Auction</h1>
        <p>Auction page preview. Bidding and registration aren’t open.</p>
      </section>
    </main>
  );
}
