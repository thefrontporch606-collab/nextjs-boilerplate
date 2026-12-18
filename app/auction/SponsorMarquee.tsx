"use client";

import Image from "next/image";
import { useId, useState } from "react";
import styles from "./auction.module.css";

export type Sponsor = { name: string; logo: string; darkBackground?: boolean };

export function SponsorMarquee({ sponsors }: { sponsors: Sponsor[] }) {
  const [paused, setPaused] = useState(false);
  const logosId = useId();

  if (!sponsors.length) return null;

  function renderLogos(isMirror: boolean) {
    const repeats = Math.max(1, Math.ceil(6 / sponsors.length));
    return Array.from({ length: repeats }, (_, index) =>
      sponsors.map(({ name, logo, darkBackground }) => (
        <li className={styles.tile} key={`${index}:${name}`} aria-hidden={isMirror || index > 0 || undefined}>
          <Image src={logo} alt={isMirror || index > 0 ? "" : name} width={240} height={90} loading="eager" data-dark-background={darkBackground || undefined} unoptimized />
        </li>
      )),
    );
  }

  return (
    <section aria-labelledby="auction-sponsors" className={styles.sponsors}>
      <div className={styles.ribbon}>
        <div className={styles.ribbonInner}>
          <h2 id="auction-sponsors">Auction sponsors &amp; supporters</h2>
          <button className={styles.pause} type="button" aria-controls={logosId} onClick={() => setPaused(value => !value)}>
            {paused ? "Resume logos" : "Pause logos"}
          </button>
        </div>
      </div>
      <div className={styles.viewport} id={logosId} data-paused={paused}>
        <div className={styles.track}>
          <ul className={styles.group} aria-label="Sponsor and supporter logos">{renderLogos(false)}</ul>
          <ul className={styles.group} aria-hidden="true">{renderLogos(true)}</ul>
        </div>
      </div>
    </section>
  );
}
