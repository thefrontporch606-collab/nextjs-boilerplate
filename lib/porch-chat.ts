import { federalBenefits, featuredPerks, nationalOffers } from "./veteran-discounts";
import type { VeteranResourceCategory } from "./veteran-resources/types";

export type ChatLink = { label: string; href: string };
export type ChatAnswer = { text: string; links?: ChatLink[]; needsLocation?: boolean; cards?: { title: string; detail: string; links: ChatLink[] }[] };

const directoryLink = { label: "Veteran resources", href: "/veteran-resources" };
const supportLink = { label: "Request Front Porch support", href: "/request-support" };
const discountLink = { label: "All listed discounts", href: "/veteran-discounts" };
const vaForms = { label: "Search official VA forms", href: "https://www.va.gov/find-forms/" };
const directDepositPortal = {
  label: "Manage direct deposit on VA.gov",
  href: "https://www.va.gov/profile/financial-information/direct-deposit",
};
const directDepositHelp = {
  label: "VA direct deposit instructions",
  href: "https://www.va.gov/change-direct-deposit/",
};
const reviewLink = { label: "Compare VA decision review options", href: "https://www.va.gov/decision-reviews/" };
const calendarLinks = [
  { label: "Kentucky Veterans Affairs calendar", href: "https://veterans.ky.gov/Pages/Calendar.aspx" },
  { label: "Somerset American Legion events", href: "https://www.legion38ky.org/" },
  { label: "VA Lexington events", href: "https://www.va.gov/lexington-health-care/events/" },
  { label: "VA Mountain Home events", href: "https://www.va.gov/mountain-home-health-care/events/" },
];
const publicEvents = [
  {
    title: "Veteran Coffee Club of Lake Cumberland",
    place: "Somerset, Pulaski County",
    detail: "December 15, 2026, 10–11:30 a.m. ET. The Energy Center, 306 East Mount Vernon Street, Somerset.",
    start: "2026-12-15T10:00:00-05:00",
    end: "2026-12-15T11:30:00-05:00",
    source: "https://somersetpulaskichamber.com/event-calendar/",
  },
  {
    title: "PACT Act and toxic exposure session",
    place: "Lexington",
    detail: "December 17, 2026, 1–3 p.m. ET. 2250 Leestown Road, Building 16, first-floor check-in.",
    start: "2026-12-17T13:00:00-05:00",
    end: "2026-12-17T15:00:00-05:00",
    source: "https://www.va.gov/lexington-health-care/events/",
  },
  {
    title: "PACT Act and toxic exposure session",
    place: "Lexington",
    detail: "January 7, 2027, 1–3 p.m. ET. 2250 Leestown Road, Building 16, first-floor check-in.",
    start: "2027-01-07T13:00:00-05:00",
    end: "2027-01-07T15:00:00-05:00",
    source: "https://www.va.gov/lexington-health-care/events/",
  },
];

const forms = [
  ["21-526EZ", "Disability compensation", /new disability|increase|initial claim|file (?:\w+ )*disability|disability compensation/i],
  ["21-0966", "Intent to file", /intent to file|gathering evidence before filing/i],
  ["20-0995", "Supplemental Claim", /supplemental|(?:denied|decision|appeal).*new (?:and relevant )?evidence|new (?:and relevant )?evidence.*(?:denied|decision|appeal)/i],
  ["20-0996", "Higher-Level Review", /higher.level review/i],
  ["10182", "Board Appeal", /board appeal|notice of disagreement/i],
  ["10-10EZ", "Apply for VA health care", /apply (?:for )?(?:va )?health ?care|enroll (?:in )?(?:va )?health ?care/i],
  ["21-686C", "Add or remove dependents", /(?:add|remove|update) .*?(?:dependent|spouse|child)/i],
  ["21-10210", "Lay or witness statement", /buddy statement|lay statement|witness statement/i],
] as const;

const offers = [
  ...featuredPerks,
  ...nationalOffers,
  ...federalBenefits.map(([name, offer, url]) => ({ name, offer, url })),
];

const topics: [RegExp, string[], string[]][] = [
  [/\b(rent|evic\w*|homeless\w*|shelter|hous\w*|sleep in (?:my|the) car|nowhere to (?:sleep|stay))\b/i, ["homelessness", "financial"], ["rent", "housing", "shelter", "eviction"]],
  [/\b(utilit\w*|electric\w*|water bill|heat bill|shutoff)\b/i, ["financial"], ["utility", "utilities", "emergency assistance"]],
  [/\b(food|grocer\w*|pantr\w*|hungry|hunger|meals)\b/i, ["local & regional"], ["food", "pantry", "meals"]],
  [/\b(ride|transport\w*|travel reimbursement)\b/i, ["transportation"], ["ride", "transportation", "travel reimbursement"]],
  [/\b(job\w*|employ\w*|resume|career\w*)\b/i, ["employment"], ["employment", "jobs", "training"]],
  [/\b(va claim\w*|accredited|vso|benefit\w* representative)\b/i, ["benefits & claims"], ["accredited", "claims"]],
  [/\b(legal|lawyer|attorney|court)\b/i, ["legal"], ["legal", "attorney"]],
  [/\b(school|college|gi bill|tuition|education)\b/i, ["education"], ["education", "tuition"]],
  [/\b(burial|cemetery|funeral)\b/i, ["burial"], ["burial", "cemetery"]],
  [/\b(health\s?care|doctor|clinic|medical)\b/i, ["healthcare"], ["health care", "clinic"]],
  [/\b(mental health|therapy|ptsd|counseling)\b/i, ["crisis"], ["mental health", "counseling"]],
  [/\b(dd\s?214|service records|veteran id|id card)\b/i, ["identification"], ["records", "identification"]],
];

const places: Record<string, string> = {
  corbin: "whitley knox", london: "laurel", barbourville: "knox", williamsburg: "whitley",
  somerset: "pulaski", hazard: "perry", middlesboro: "bell", pineville: "bell",
  manchester: "clay", hyden: "leslie", jackson: "breathitt", booneville: "owsley",
  whitley: "whitley", knox: "knox", laurel: "laurel", pulaski: "pulaski",
  perry: "perry", bell: "bell", clay: "clay", leslie: "leslie", owsley: "owsley",
  breathitt: "breathitt", harlan: "harlan", knott: "knott", rockcastle: "rockcastle",
  mccreary: "mccreary", pikeville: "pike", pike: "pike", letcher: "letcher",
};
const countyWords = [...new Set(Object.values(places).join(" ").split(" ").concat("jackson"))];
const countyPattern = new RegExp(`\\b(${countyWords.join("|")})\\s+county\\b`, "gi");
const locationPattern = new RegExp(`\\b(?:${Object.keys(places).join("|")})\\b`, "gi");
const commonWords = new Set("what where about can could have help need find veteran veterans kentucky please with from near want looking county assistance there does that this".split(" "));

function words(input: string) {
  return [...new Set(input.toLowerCase().match(/[a-z0-9]{3,}/g) ?? [])].filter((word) => !commonWords.has(word));
}

function safeWebsite(url: string) {
  try {
    const website = new URL(url);
    return ["https:", "http:"].includes(website.protocol) ? website.href : "";
  } catch {
    return "";
  }
}

export function porchAnswer(question: string, directory: VeteranResourceCategory[], previous = ""): ChatAnswer {
  const query = question.trim();
  if (/\b(suicid\w*|kill myself|end my life|hurt myself|self.harm|988|crisis line)\b/i.test(query)) {
    return { text: "You can reach the Veterans Crisis Line now. Call 988 and press 1, or text 838255. If you or someone else is in immediate physical danger, call 911.", links: [
      { label: "Call 988", href: "tel:988" },
      { label: "Text 838255", href: "sms:838255" },
      { label: "Veterans Crisis Line", href: "https://www.veteranscrisisline.net/" },
    ] };
  }
  if (/\b(\d{3}[- ]\d{2}[- ]\d{4}|\d{9})\b/.test(query)) {
    return { text: "Please remove any Social Security or claim number and try again. A county and a short description of what you need are enough to start.", links: [supportLink] };
  }

  const depositQuestion = /\bdirect[\s-]*deposits?\b/i.test(query)
    || /\b(?:bank(?:ing)? (?:account|details|info(?:rmation)?)|routing number)\b/i.test(query)
      && /\b(?:va|disability|pension|benefits?|gi bill)\b/i.test(query);
  if (depositQuestion) {
    if (/\b(?:travel pay|travel reimbursement|mileage|caregiver|stipend|copay|co-pay|life insurance|champva|sbhcbp|cwvv)\b/i.test(query)) {
      return {
        text: "VA uses a separate process for this type of payment. Open the VA guide and choose your payment type for the correct portal or form. Enter banking information only through VA’s official process.",
        links: [{ label: "VA direct deposit by payment type", href: "https://www.va.gov/resources/direct-deposit-for-your-va-payments/" }],
      };
    }
    return {
      text: "Sign in to your VA.gov profile to manage direct deposit for VA disability compensation, pension, or education benefits. Choose your benefit, select Edit, and save your changes. Enter bank details only on VA.gov.",
      links: [directDepositPortal, directDepositHelp],
    };
  }

  const explicitCounties = Array.from(query.matchAll(countyPattern), (match) => match[1].toLowerCase());
  const hasCorbin = /\bcorbin\b/i.test(query);
  const hasHomeCounty = explicitCounties.length > 0 || /\b(?:laurel|knox|whitley)\b/i.test(query);
  const bareCorbin = hasCorbin && !hasHomeCounty && !/\bnorth corbin\b/i.test(query);
  const where = explicitCounties.length ? explicitCounties : /\bnorth corbin\b/i.test(query) ? ["laurel"] :
    (query.match(locationPattern) ?? []).map((place) => place.toLowerCase()).filter((place) => place !== "corbin" || bareCorbin);
  const isLocationReply = where.length > 0 && /^(?:i(?:’|'| a)m in |i live in |in |near )?[a-z ,]+(?:,?\s+ky)?[.!]?$/i.test(query)
    && words(query).every((word) => word in places || ["live"].includes(word));
  const context = isLocationReply ? `${previous} ${query}` : query;
  const merchant = offers.filter(({ name }) => context.toLowerCase().includes(name.toLowerCase().replace("’", "'")) || context.toLowerCase().includes(name.toLowerCase()));
  if (merchant.length || /\b(discount\w*|perks?|military offer|military savings|vettix)\b/i.test(context)) {
    const featured = merchant.length ? merchant : [...featuredPerks, ...nationalOffers];
    return {
      text: "Here are offers and benefits listed by The Front Porch. Check the provider’s current terms for eligibility, verification and expiration before buying or traveling.",
      links: [discountLink],
      cards: featured.map(({ name, offer, url }) => ({ title: name, detail: offer, links: [{ label: "Check official terms", href: url }] })),
    };
  }
  if (/\b(upcoming|events?|calendar|this weekend|what.s going on|resource fair)\b/i.test(context)) {
    const now = Date.now();
    const location = where.length ? where : /\blexington\b/i.test(context) ? ["lexington"] : [];
    const easternDay = (time: number) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(time);
    const today = Date.parse(easternDay(now));
    const day = 86_400_000;
    const weekday = new Date(today).getUTCDay();
    let firstDate = today;
    let lastDate = today + 60 * day;
    if (/\btoday\b/i.test(context)) lastDate = today;
    if (/\btomorrow\b/i.test(context)) firstDate = lastDate = today + day;
    if (/\bthis weekend\b/i.test(context)) {
      firstDate = weekday === 0 ? today : today + (6 - weekday) * day;
      lastDate = weekday === 0 ? today : firstDate + day;
    }
    if (/\bthis week\b/i.test(context)) lastDate = today + ((7 - weekday) % 7) * day;
    if (/\bnext week\b/i.test(context)) {
      firstDate = today + (7 - (weekday + 6) % 7) * day;
      lastDate = firstDate + 6 * day;
    }
    const upcoming = publicEvents.filter((event) => Date.parse(event.end) > now
      && Date.parse(event.start.slice(0, 10)) >= firstDate && Date.parse(event.start.slice(0, 10)) <= lastDate
      && (!location.length || location.some((place) => event.place.toLowerCase().includes(place))));
    return {
      text: upcoming.length
        ? "Here are upcoming events in the current listings. Confirm details with the organizer before traveling."
        : "I don’t have a confirmed event in the listings for that location or time. Check these calendars for current dates and registration.",
      links: calendarLinks,
      cards: upcoming.map(({ title, detail, source }) => ({ title, detail, links: [{ label: "Organizer’s calendar", href: source }] })),
    };
  }

  const exactForm = forms.find(([number]) => context.toLowerCase().includes(number.toLowerCase()));
  const vaContext = /\b(?:va|veterans affairs|disability|compensation|pension|benefits?)\b/i.test(context);
  const appealContext = /\b(?:appeal\w*|decision review)\b/i.test(context);
  if (!exactForm && (vaContext || appealContext) && /\b(?:claim\w*|appeal\w*|decision review)\b/i.test(context) && /\b(?:status|track\w*|check on|any update)\b/i.test(context)) {
    return { text: "Sign in to VA.gov to check the status of your VA claim, decision review, or appeal.", links: [{ label: "Check your VA claim or appeal status", href: "https://www.va.gov/claim-or-appeal-status/" }] };
  }
  if (!exactForm && /\b(?:download|get|print|find|view|need|copy)\b/i.test(context) && /\b(?:va|benefits?|disability|award)\b/i.test(context) && /\b(?:benefits? (?:verification |summary )?letter|award letter|disability letter|va letter)\b/i.test(context)) {
    return { text: "Sign in to VA.gov to view and download your VA benefit letters.", links: [{ label: "Download VA benefit letters", href: "https://www.va.gov/records/download-va-letters/" }] };
  }
  const specificReview = forms.slice(2, 5).find(([, , intent]) => intent.test(context));
  if (!exactForm && !specificReview && (vaContext || appealContext || /\bclaim\b/i.test(context)) && /\b(?:denied|denial|appeal\w*|decision review|disagree)\b/i.test(context)) {
    return { text: "If you disagree with a VA benefits decision, check your decision letter for the deadline and compare the VA review options before filing again.", links: [reviewLink, { label: "Get help from an accredited representative", href: "https://www.va.gov/get-help-from-accredited-representative/" }] };
  }
  const matchedForm = exactForm ?? specificReview ?? forms.find(([number, , intent]) => context.toLowerCase().includes(number.toLowerCase()) || intent.test(context));
  if (matchedForm) {
    const [number, title] = matchedForm;
    return {
      text: `Start with VA Form ${number} for ${title.toLowerCase()}. Open the VA instructions to confirm that it fits your situation and see how to file.`,
      links: [{ label: `Official VA Form ${number}`, href: `https://www.va.gov/forms/${number.toLowerCase()}/` }, vaForms],
    };
  }
  if (/\b(denied|appeal\w*|decision review|disagree)\b/i.test(context)) {
    return { text: "For a VA decision, start with the decision letter and check the review options and deadlines. Do you have new and relevant evidence, or do you want VA to review the evidence it already had?", links: [reviewLink, { label: "Get help from an accredited representative", href: "https://www.va.gov/get-help-from-accredited-representative/" }] };
  }
  if (/\b(?:va forms?|forms? (?:do i|should i|for my))\b/i.test(context)) {
    return { text: "What are you trying to do with VA? For example, start a disability claim, request an increase, add a dependent, or apply for health care.", links: [vaForms] };
  }
  if (/\b(?:request support|apply for (?:help|assistance)|contact (?:the )?front porch|support application)\b/i.test(context)) {
    return { text: "Use The Front Porch support application for help with housing outreach, emergency relief, employment, VA claims guidance, or peer support. The team will review your request.", links: [supportLink] };
  }
  if (/^(?:hi|hello|hey|good morning)[!. ]*$/i.test(query)) {
    return { text: "Hi. What can I help you find today? You can tell me your county and what you need, or ask about discounts, VA forms, or events." };
  }

  const terms = words(isLocationReply ? previous : query).filter((word) => !(word in places));
  const relevantTopics = topics.filter(([intent]) => intent.test(context));
  if (bareCorbin) {
    return { text: "Which county do you live in: Knox, Whitley, or Laurel? I can narrow down the resources once I know your home county.", needsLocation: true };
  }
  const counties = explicitCounties.length ? explicitCounties : where.flatMap((place) => places[place].split(" "));
  const results = directory.flatMap((category) => category.groups.flatMap(([scope, resources]) => resources.map((resource) => {
    const name = resource.name.toLowerCase();
    const namedCounties = Array.from(name.matchAll(countyPattern), (match) => match[1]);
    const explicitCountyConflict = scope === "Local" && explicitCounties.length > 0
      && namedCounties.length > 0 && namedCounties.every((county) => !explicitCounties.includes(county));
    if (explicitCountyConflict) return { resource, scope, score: 0 };
    const detail = `${resource.desc} ${resource.note}`.toLowerCase();
    const geography = `${name} ${detail} ${resource.address.toLowerCase()}`;
    const textScore = terms.reduce((sum, term) => sum + (name.includes(term) ? 4 : detail.includes(term) ? 2 : 0), 0);
    const topicScore = relevantTopics.reduce((sum, [, groups, keywords]) => sum
      + (groups.some((group) => category.title.toLowerCase().includes(group)) ? 3 : 0)
      + keywords.filter((keyword) => `${name} ${detail}`.includes(keyword)).length * 3, 0);
    const localMatch = [...where, ...counties].some((place) => new RegExp(`\\b${place}\\b`).test(geography));
    const score = textScore + topicScore;
    return { resource, scope, score: score >= 3 ? score + (localMatch ? 9 : scope === "Local" && where.length ? -3 : 0) : 0 };
  }))).filter(({ score }) => score >= 3).sort((a, b) => b.score - a.score);

  const seen = new Set<string>();
  const matches = results.filter(({ resource }) => {
    if (seen.has(resource.name)) return false;
    seen.add(resource.name);
    return true;
  }).slice(0, 3);
  if (!matches.length) {
    return { text: "Tell me what kind of help you need and your Kentucky city or county. For example, “rent help in Knox County” or “a ride to my VA appointment.”", links: [directoryLink, supportLink] };
  }
  return {
    text: where.length
      ? "Here are the closest matches I found in our directory. Check each listing’s service area and call the provider to confirm eligibility and current availability."
      : "Here are matches from our directory. What Kentucky city or county are you in? I can use that to narrow down the options.",
    links: [directoryLink, supportLink],
    needsLocation: !where.length,
    cards: matches.map(({ resource, scope }) => {
      const website = safeWebsite(resource.website);
      const phone = resource.phone.match(/(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/)?.[0].replace(/[^\d+]/g, "");
      return {
        title: resource.name,
        detail: [scope, resource.desc, resource.note, resource.address, resource.phone, resource.email].filter(Boolean).join("\n"),
        links: [
          ...(phone ? [{ label: "Call provider", href: `tel:${phone}` }] : []),
          ...(website ? [{ label: "Provider website", href: website }] : []),
        ],
      };
    }),
  };
}
