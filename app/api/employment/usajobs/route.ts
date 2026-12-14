import { NextResponse } from "next/server";

export const runtime = "edge";
export const dynamic = "force-dynamic";

type Announcement = {
  PositionTitle?: string;
  OrganizationName?: string;
  PositionLocationDisplay?: string;
  PositionURI?: string;
  PublicationStartDate?: string;
  ApplicationCloseDate?: string;
};
type Entry = { MatchedObjectDescriptor?: Announcement };
const params = new URLSearchParams({
  LocationName: "Kentucky",
  WhoMayApply: "Public",
  SortField: "opendate",
  SortDirection: "Desc",
  ResultsPerPage: "6",
});

function officialLink(value?: string) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      ["www.usajobs.gov", "usajobs.gov"].includes(url.hostname) &&
      /^\/job\/\d+\/?$/.test(url.pathname) ? `https://www.usajobs.gov${url.pathname}` : null;
  } catch {
    return null;
  }
}

export async function GET() {
  const key = process.env.USAJOBS_API_KEY;
  const email = process.env.USAJOBS_API_EMAIL;
  if (!key || !email) return NextResponse.json({ status: "unconfigured", jobs: [] }, { headers: { "Cache-Control": "no-store" } });

  try {
    const upstream = await fetch(`https://data.usajobs.gov/api/Search?${params}`, {
      headers: { Accept: "application/json", "User-Agent": email, "Authorization-Key": key },
      redirect: "error",
      signal: AbortSignal.timeout(6000),
    });
    if (!upstream.ok) throw new Error("Federal feed unavailable");
    const data = await upstream.json() as { SearchResult?: { SearchResultItems?: Entry[] } };
    const items = data.SearchResult?.SearchResultItems;
    if (!Array.isArray(items)) throw new Error("Unexpected federal feed");
    const jobs = items.slice(0, 6).flatMap(({ MatchedObjectDescriptor: job }) => {
      const url = officialLink(job?.PositionURI);
      if (!url || !job?.PositionTitle) return [];
      return [{
        title: job.PositionTitle,
        employer: job.OrganizationName ?? "",
        location: job.PositionLocationDisplay ?? "Kentucky",
        posted: job.PublicationStartDate?.slice(0, 10),
        closes: job.ApplicationCloseDate?.slice(0, 10),
        url,
      }];
    });
    return NextResponse.json({ status: "ok", jobs, checkedAt: new Date().toISOString() }, {
      headers: { "Cache-Control": "public, max-age=300, s-maxage=900" },
    });
  } catch {
    return NextResponse.json({ status: "unavailable", jobs: [] }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
