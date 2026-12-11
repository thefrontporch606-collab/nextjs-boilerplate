"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./auction.module.css";

export type Sponsor = { name: string; logo: string };

const samples: Sponsor[] = Array.from({ length: 7 }, (_, index) => ({
  name: `Sample logo ${index + 1}`,
  logo: `/auction/preview/mark-${index + 1}.svg`,
}));

export function SponsorMarquee({ sponsors }: { sponsors: Sponsor[] }) {
  const [paused, setPaused] = useState(false);
  const isPreview = sponsors.length === 0;
  const logos = isPreview ? samples : sponsors;

  function renderLogos() {
    return logos.map(({ name, logo }) => (
      <li className={styles.tile} key={name}>
        <Image src={logo} alt={name} width={160} height={48} unoptimized />
      </li>
    ));
  }

  return (
    <section aria-labelledby="auction-sponsors" className={styles.sponsors}>
      <div className={styles.ribbon}>
        <div className={styles.ribbonInner}>
          <h2 id="auction-sponsors">Auction sponsors</h2>
          {isPreview && <p>Sample logos · Preview only</p>}
          <button
            className={styles.pause}
            type="button"
            onClick={() => setPaused(value => !value)}
            aria-controls="auction-sponsor-logos"
          >
            {paused ? "Resume logos" : "Pause logos"}
          </button>
        </div>
      </div>
      <div className={styles.viewport} id="auction-sponsor-logos" data-paused={paused}>
        <div className={styles.track}>
          <ul className={styles.group} aria-label={isPreview ? "Sample sponsor logos" : "Sponsor logos"}>{renderLogos()}</ul>
          <ul className={styles.group} aria-hidden="true">{renderLogos()}</ul>
        </div>
      </div>
    </section>
  );
}
