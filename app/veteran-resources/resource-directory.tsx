"use client";

import { useMemo, useState } from "react";
import type { VeteranResource, VeteranResourceCategory } from "@/lib/veteran-resources/types";

function phoneHref(phone: string) {
  if (/\b988\b/.test(phone)) return "tel:988";
  if (/\b2-1-1\b|\b211\b/.test(phone)) return "tel:211";
  const match = phone.match(/(?:\+?1[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}/)?.[0];
  return match ? `tel:${match.replace(/\D/g, "")}` : undefined;
}

function plainText(value: string | undefined) {
  return (value ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").toLowerCase();
}

function resourceHaystack(resource: VeteranResource, scope: string, category: VeteranResourceCategory) {
  return plainText(
    [
      resource.name,
      resource.desc,
      resource.phone,
      resource.email,
      resource.website,
      resource.address,
      resource.note,
      scope,
      category.title,
      category.note,
    ].join(" "),
  );
}

function filterCategories(categories: VeteranResourceCategory[], query: string) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return categories;

  return categories.flatMap((category) => {
    const groups = category.groups.flatMap(([scope, resources]) => {
      const matched = resources.filter((resource) => {
        const haystack = resourceHaystack(resource, scope, category);
        return terms.every((term) => haystack.includes(term));
      });
      return matched.length > 0 ? [[scope, matched] as [string, VeteranResource[]]] : [];
    });
    return groups.length > 0 ? [{ ...category, groups }] : [];
  });
}

function ResourceCard({ resource, scope }: { resource: VeteranResource; scope: string }) {
  const callLink = resource.phone ? phoneHref(resource.phone) : undefined;
  return (
    <article className="resource-card">
      <span className="scope">{scope}</span>
      <h4>{resource.name}</h4>
      {resource.desc && <p>{resource.desc}</p>}
      {resource.address && <p className="meta"><strong>Address:</strong> {resource.address}</p>}
      {resource.note && <p className="note">{resource.note}</p>}
      <div className="actions">
        {callLink && <a href={callLink}>Call {resource.phone}</a>}
        {resource.email && <a href={`mailto:${resource.email}`}>Email</a>}
        {resource.website && <a href={resource.website} target="_blank" rel="noreferrer">Official website</a>}
      </div>
    </article>
  );
}

export function ResourceDirectory({ categories }: { categories: VeteranResourceCategory[] }) {
  const [query, setQuery] = useState("");
  const searching = query.trim().length > 0;
  const visibleCategories = useMemo(() => filterCategories(categories, query), [categories, query]);

  return (
    <section className="directory" aria-label="Veteran resources directory">
      <form className="resource-search" role="search" onSubmit={(event) => event.preventDefault()}>
        <label htmlFor="resource-search">Search veteran resources</label>
        <input
          id="resource-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name, description, category, or location"
          autoComplete="off"
        />
      </form>

      {searching && visibleCategories.length === 0 ? (
        <p className="no-matches" role="status">No resources match that search. Try a different name, category, location, or keyword.</p>
      ) : (
        <>
          {!searching && (
            <div className="directory-intro">
              <p>Open a category below to view its local, state, federal, and national support network.</p>
            </div>
          )}

          {visibleCategories.map((category, categoryIndex) => (
            <details className="category" key={`${category.title}-${searching ? "search" : "browse"}`} open={searching || categoryIndex === 0}>
              <summary><span><strong>{category.title}</strong></span><b aria-hidden="true">+</b></summary>
              <div className="category-body">
                {category.note && <div className="category-note" dangerouslySetInnerHTML={{ __html: category.note }} />}
                {category.groups.map(([scope, resources]) => (
                  <section className="scope-section" key={`${category.title}-${scope}`}>
                    <h3>{scope}</h3>
                    <div className="resource-grid">{resources.map((resource) => <ResourceCard key={`${scope}-${resource.name}`} resource={resource} scope={scope} />)}</div>
                  </section>
                ))}
              </div>
            </details>
          ))}
        </>
      )}

      <style>{`
        .resource-search{margin:18px 0 0}
        .resource-search label{display:block;margin-bottom:8px;color:#123b5f;font-weight:900}
        .resource-search input{width:100%;min-height:48px;padding:12px 14px;border:2px solid #c5d3df;border-radius:12px;background:#fff;color:#17212b;font-size:16px}
        .resource-search input:focus{outline:3px solid #c9a227;outline-offset:2px;border-color:#164d78}
        .no-matches{margin:16px 0 0;padding:18px;border:1px solid #d4dee7;border-radius:16px;background:#fff;color:#3d4d5c;line-height:1.5}
      `}</style>
    </section>
  );
}
