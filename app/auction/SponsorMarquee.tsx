"use client";

import Image from "next/image";
import { useId, useState } from "react";
import styles from "./auction.module.css";

export type Sponsor = { name: string; logo: string; darkBackground?: boolean };

export function SponsorMarquee({ sponsors }: { sponsors: Sponsor[] }) {
  const [paused, setPaused] = useState(false);
  const logosId = useId();

  if (!sponsors.length) return null;

  const tiles = (copy: boolean) => (
    <ul
      className={styles.group}
      aria-hidden={copy || undefined}
      aria-label={copy ? undefined : "Auction sponsors and supporters"}
      role="list"
    >
      {sponsors.map(({ name, logo, darkBackground }) => (
        <li className={styles.tile} key={name}>
          <Image
            src={logo}
            alt=""
            width={240}
            height={90}
            loading="eager"
            data-dark-background={darkBackground || undefined}
            unoptimized
          />
          <span className={styles.sponsorName}>{name}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-label="Auction sponsor banner" className={styles.sponsors}>
      <div className={styles.viewport} id={logosId} data-paused={paused}>
        <div className={styles.track}>{tiles(false)}{tiles(true)}</div>
      </div>
      <button className={styles.pause} type="button" aria-controls={logosId} onClick={() => setPaused(value => !value)}>
        {paused ? "Resume logos" : "Pause logos"}
      </button>
    </section>
  );
}
