import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import styles from "./home.module.css";

const navigation = [
  ["Home", "/"], ["Veteran Support Request", "/request-support"],
  ["Veteran Resources", "/veteran-resources"], ["Hometown Heroes", "/hometown-heroes"], ["Shop", "/shop"],
] as const;

const lines = [
  { name: "Veterans Crisis Line", instruction: "Call 988, then press 1", tel: "tel:988", art: "crisis-line", size: [219, 76] },
  { name: "National Call Center for Homeless Veterans", instruction: "Call 877-424-3838", tel: "tel:+18774243838", art: "homeless-line", size: [233, 92] },
  { name: "Women Veterans Call Center", instruction: "Call 855-829-6636", tel: "tel:+18558296636", art: "women-line", size: [225, 105] },
] as const;

const pathways = [
  { category: "Support services", title: "Request Support From The Front Porch", description: "Get help with housing, food, transportation, health care, and other critical needs.", href: "/request-support", label: "Request Support", art: "support", size: [147, 136] },
  { category: "Resources & directory", title: "Find Veteran Resources", description: "Explore local, regional, Kentucky, and federal resources available to veterans and their families.", href: "/veteran-resources", label: "Explore Resources", art: "resources", size: [146, 126] },
  { category: "Honor & memorial", title: "Honor a Veteran", description: "Visit Hometown Heroes to remember the fallen and recognize the veterans who have served our community.", href: "/hometown-heroes", label: "Visit Hometown Heroes", art: "heroes", size: [140, 141] },
] as const;

const resources = [
  ["Housing and homelessness", "https://www.va.gov/homeless/"],
  ["Rent and utility assistance", "/request-support"],
  ["Employment and training", "https://www.va.gov/careers-employment/"],
  ["PTSD and mental health", "https://www.mentalhealth.va.gov/"],
  ["Crisis support", "https://www.veteranscrisisline.net/"],
  ["Food assistance", "/veteran-resources"],
] as const;

export default function HomePage() {
  return (
    <div className={styles.home}>
      <a className="skip-link" href="#home-content">Skip to main content</a>
      <header className={styles.header}>
        <div className={styles.masthead}>
          <Link href="/" aria-label="The Front Porch home">
            <Image src="/home/header-brand.webp" alt="The Front Porch" width={326} height={117} loading="eager" unoptimized />
          </Link>
          <a href={siteConfig.donationUrl} aria-label="Donate now to The Front Porch">
            <Image src="/home/donate.webp" alt="Donate now. Support our veterans." width={350} height={74} loading="eager" unoptimized />
          </a>
        </div>
        <nav className={styles.nav} aria-label="Main navigation">
          <div className={styles.navInner}>
            {navigation.map(([label, href]) => <Link key={href} href={href} aria-current={href === "/" ? "page" : undefined}>{label}</Link>)}
            <a href={siteConfig.donationUrl}>Donate</a>
          </div>
        </nav>
      </header>
      <main id="home-content" tabIndex={-1}>
        <h1 className={styles.srOnly}>The Front Porch: Proudly supporting Southeastern Kentucky’s veterans</h1>
        <Image className={styles.hero} src="/home/hero.webp" alt="" width={1008} height={521} preload unoptimized />

        <div className={styles.wrap}>
          <section className={styles.lines} aria-label="Veteran helplines">
            {lines.map(({name, instruction, tel, art, size}) => (
              <a key={tel} href={tel} aria-label={`${name}. ${instruction}`}>
                <Image src={`/home/${art}.webp`} alt="" width={size[0]} height={size[1]} unoptimized />
                <span className={styles.lineNumber}>{instruction}</span>
              </a>
            ))}
          </section>

          <section className={styles.cards} aria-label="Ways we can help">
            {pathways.map(({ category, title, description, href, label, art, size }) => (
              <Link className={styles.card} key={href} href={href}>
                <p className={styles.category}>{category}</p>
                <div className={styles.cardArt}>
                  <Image src={`/home/${art}.webp`} alt="" width={size[0]} height={size[1]} unoptimized />
                </div>
                <h2>{title}</h2>
                <p className={styles.description}>{description}</p>
                <span className={styles.button}>{label} <span aria-hidden="true">→</span></span>
              </Link>
            ))}
          </section>

          <section className={styles.updates} aria-label="Veteran assistance and auction">
            <div className={styles.help}>
              <h2 className={styles.srOnly}>Find help by need</h2>
              <ul>
                {resources.map(([label, href], index) => (
                  <li key={label}><a href={href}><span aria-hidden="true">{index + 1}</span>{label}<b aria-hidden="true">›</b></a></li>
                ))}
              </ul>
            </div>
            <Link className={styles.auction} href="/auction" aria-label="See the Helping Heroes online charity auction. Bidding opens later.">
              <Image src="/home/auction.webp" alt="The Front Porch Online Auction. Bid, support, give back." width={436} height={240} unoptimized />
              <span>Auction preview <span aria-hidden="true">→</span></span>
            </Link>
          </section>

          <section className={styles.newsletter} aria-labelledby="newsletter-title">
            <div>
              <p className={styles.category}>The Front Porch · Community Newsletter</p>
              <div className={styles.newsTitle}>
                <Image src="/home/newsletter.webp" alt="" width={75} height={75} unoptimized />
                <h2 id="newsletter-title">The Front Porch Newsletter</h2>
              </div>
              <p>Veteran news, local resources, and event and auction announcements.</p>
            </div>
            <div className={styles.newsStatus}>
              <p><strong>Email signup is coming soon.</strong></p>
              <Link href="/auction">See the auction preview <span aria-hidden="true">→</span></Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
