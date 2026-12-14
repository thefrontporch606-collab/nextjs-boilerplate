import Image from "next/image";
import styles from "./home.module.css";

const statistics = [
  {
    title: "Veteran homelessness",
    facts: [["~29,800", "estimated 2026 point-in-time count; 32,495 in 2025"], ["5%", "of all U.S. homeless adults"], ["56%", "decline since 2010"]],
    chart: ["homeless", "Bar chart comparing estimated Veteran homelessness counts from 2010 through 2026.", 400, 148],
  },
  {
    title: "Housing risk",
    facts: [["1.4M+", "veterans face severe housing cost burden."], ["2×", "higher risk for those with mental health or substance use needs."], ["64%", "of community partners report high housing need."]],
  },
  {
    title: "Employment",
    facts: [["2.9%", "Veteran unemployment (Oct. 2026), compared with 4.0–4.2% for non-veterans."], ["~294,000", "unemployed veterans."], ["6.6%", "for disabled veterans; 4.6% for women veterans."]],
    chart: ["employment", "Line chart comparing Veteran and non-Veteran unemployment trends from 2018 through 2026.", 393, 121],
  },
  {
    title: "PTSD & mental health",
    facts: [["7%", "lifetime PTSD prevalence (~15% OIF/OEF, 13% women)."], ["1.59M+", "VA-rated for PTSD."], ["77%", "increase in VA mental health claims since 2020."]],
    chart: ["mental", "Line chart depicting an increase in VA mental health claims from 2020 to 2025.", 388, 126],
  },
  {
    title: "Suicide & care gaps",
    facts: [["17.7", "Veteran suicides per day (~6,500 annually)."], ["62%", "not enrolled in VA care prior to death."], ["50%", "enrolled in VHA care; rates fell among enrollees."], ["14% (~2.8M)", "have substance use disorder, with high co-occurrence with mental health needs."]],
  },
  {
    title: "Food insecurity",
    facts: [["~1.4M", "veterans experience food insecurity annually (RAND / GAO)."], ["1 in 9 (11.1%)", "working-age veterans face regular food hardship."], ["22%+", "food insecurity rate among low-income veterans."]],
    chart: ["food", "Food insecurity by group: working-age veterans 11.1%, low-income veterans 22.0%, and post-9/11 and women veterans 27.5%.", 394, 87],
  },
] as const;

export function VeteranStatistics() {
  return (
    <section className={styles.statisticsGrid} aria-label="Veteran statistics">
      {statistics.map(({ title, facts, ...rest }, index) => {
        const chart = "chart" in rest ? rest.chart : undefined;
        return (
          <article className={styles.statCard} key={title}>
            <h2><span aria-hidden="true">{index + 1}</span>{title}</h2>
            <ul>{facts.map(([figure, description]) => (
              <li key={figure}><strong>{figure}</strong>{" "}{description}</li>
            ))}</ul>
            {chart && (
              <Image src={`/home/stat-chart-${chart[0]}.webp`} alt={chart[1]} width={chart[2]} height={chart[3]} unoptimized />
            )}
          </article>
        );
      })}
    </section>
  );
}
