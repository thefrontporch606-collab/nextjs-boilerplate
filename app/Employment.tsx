"use client";

import { useEffect, useState } from "react";
import styles from "./home.module.css";

const usaSearch = "https://www.usajobs.gov/Search/Results?l=Kentucky&hp=public&s=startdate&sd=desc";
const localCities = ["London", "Corbin", "Somerset", "Hazard", "Pikeville", "Ashland"];
type Job = { title: string; employer: string; location: string; url: string; posted?: string; closes?: string };
type Feed = { status: "ok" | "unconfigured" | "unavailable"; jobs: Job[]; checkedAt?: string };

function indeedSearch(city: string) {
  return `https://www.indeed.com/jobs?${new URLSearchParams({ l: `${city}, KY`, radius: "15", sort: "date" })}`;
}

export function Employment() {
  const [feed, setFeed] = useState<Feed | null>(null);
  useEffect(() => {
    const abort = new AbortController();
    fetch("/api/employment/usajobs", { signal: abort.signal })
      .then(async response => {
        if (!response.ok) throw new Error("Feed unavailable");
        const result = await response.json() as Feed;
        setFeed(result);
      })
      .catch(() => {
        if (!abort.signal.aborted) setFeed({ status: "unavailable", jobs: [] });
      });
    return () => abort.abort();
  }, []);

  const indeedApp = process.env.NEXT_PUBLIC_INDEED_PARTNER_APP_ID;
  const indeedPlacement = process.env.NEXT_PUBLIC_INDEED_PLACEMENT_ID;
  return (
    <section className={styles.employment} aria-labelledby="employment-title">
      <h2 id="employment-title">Employment</h2>
      <div className={styles.jobSources}>
        <section className={styles.jobPanel} aria-labelledby="usajobs-heading">
          <h3 id="usajobs-heading">USAJOBS</h3>
          <p>New federal job announcements in Kentucky, open to the public.</p>
          <div aria-live="polite">
            {feed?.jobs.length ? (
              <>
                <ol className={styles.jobRows}>
                  {feed.jobs.map(job => <li key={job.url}>
                    <a href={job.url}><strong>{job.title}</strong><span>{[job.employer, job.location].filter(Boolean).join(" · ")}</span></a>
                  </li>)}
                </ol>
                {feed.checkedAt && <p className={styles.jobNote}>Retrieved from USAJOBS on <time dateTime={feed.checkedAt}>{feed.checkedAt.slice(0, 10)}</time>. This site is not endorsed by the U.S. Office of Personnel Management.</p>}
              </>
            ) : (
              <p className={styles.jobNote}>
                {feed === null ? "Checking for new listings…" :
                  feed.status === "ok" ? "No jobs were returned by the feed. See USAJOBS for current results." :
                  "Live listings aren’t available here. View current announcements on USAJOBS."}
              </p>
            )}
          </div>
          <a className={styles.jobMore} href={usaSearch}>Browse USAJOBS listings <span aria-hidden="true">→</span></a>
        </section>
        <section className={styles.jobPanel} aria-labelledby="indeed-heading">
          <h3 id="indeed-heading">Indeed</h3>
          {indeedApp && indeedPlacement && (
            <IndeedListings app={indeedApp} placement={indeedPlacement} />
          )}
          <p>Search recently posted jobs near these Kentucky communities in the 606 area.</p>
          <ul className={styles.jobRows}>
            {localCities.map(city => (
              <li key={city}><a href={indeedSearch(city)}><strong>{city}, KY</strong><span>View current results on Indeed</span></a></li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}

function IndeedListings({ app, placement }: { app: string; placement: string }) {
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://plugins.indeed.com/publisher-plugin/main.js";
    script.crossOrigin = "anonymous";
    script.async = true;
    document.head.append(script);
    return () => script.remove();
  }, []);
  return <div data-indeed-plugin-type="job-search" data-indeed-partner-app-id={app}
    data-indeed-placement-id={placement} data-indeed-search-limit="6" data-indeed-search-where="London, KY" />;
}
