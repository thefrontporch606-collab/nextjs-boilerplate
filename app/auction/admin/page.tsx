import type { Metadata } from "next";
import Link from "next/link";
import { DraftEditor } from "./DraftEditor";
import styles from "../auction.module.css";

export const metadata: Metadata = {
  title: "Auction Staff Login",
  robots: { index: false, follow: false },
};

export default function AuctionAdminPage() {
  return (
    <main className={styles.staffPage}>
      <Link href="/auction">← Back to the auction</Link>
      <h1>Auction Staff Login</h1>
      <p>Staff sign-in isn’t connected in this preview. No password or account is needed to test the layout below.</p>
      <details className={styles.staffEditor}>
        <summary>Try the draft editor</summary>
        <p>Use sample content only. Drafts stay in this browser and never appear in the public auction.</p>
        <DraftEditor />
      </details>
    </main>
  );
}
