"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import styles from "./request-support.module.css";

const FORMSUBMIT_URL = "https://formsubmit.co/ajax/porch.admin@frontporch606.com";

const TITLE = "The Front Porch — Veteran Assistance & Support Application";
const SUBTITLE =
  "Complete this intake with your contact details, service background, and the support you’re requesting; submission does not guarantee assistance.";

const LABELS = {
  applicant: "Applicant name",
  first: "First Name",
  last: "Last Name",
  email: "Email address",
  phone: "Phone number",
  city: "City or county in Kentucky",
  branch: "Branch of Service",
  from: "From",
  to: "To",
  discharge: "Discharge Type",
  support: "What support are you seeking?",
  other: "Other support",
  urgency: "How urgent is your current need?",
  needs: "Please describe your current needs and the assistance you are requesting.",
  consentContact:
    "I consent to The Front Porch contacting me about this application using the contact information I provided.",
  consentAccuracy: "I acknowledge that the information I provided is accurate to the best of my knowledge.",
  referral:
    "Do you authorize The Front Porch to share relevant information from your application with other organizations that may be able to provide you with assistance, resources, or support?",
} as const;

const BRANCHES = [
  "U.S. Army",
  "U.S. Marine Corps",
  "U.S. Navy",
  "U.S. Air Force",
  "U.S. Coast Guard",
  "U.S. Space Force",
] as const;

const DISCHARGE_TYPES = [
  "Honorable",
  "General (Under Honorable Conditions)",
  "Other Than Honorable",
  "Bad Conduct",
  "Dishonorable",
  "Uncharacterized (Entry-Level Separation)",
  "Dismissal",
  "Still Serving",
  "Other / Unsure",
] as const;

const SUPPORT_OPTIONS = [
  "Homeless Veteran Outreach",
  "Emergency Relief Support (rent, utilities, transportation)",
  "Veteran Employment Assistance",
  "Work Supplies & Job Readiness",
  "VA Claims & Benefits Guidance",
  "Community & Peer Support",
] as const;

const URGENCY_OPTIONS = [
  "Immediate concern",
  "Urgent within the next few days",
  "Not urgent, but support would help",
  "Unsure",
] as const;

const REFERRAL_OPTIONS = [
  "Yes, I authorize The Front Porch to share relevant information for this purpose.",
  "No, I do not authorize The Front Porch to share my information for this purpose.",
] as const;

const SERVICE_YEARS = Array.from({ length: 2026 - 1940 + 1 }, (_, index) => String(2026 - index));

const CONFIRMATION_HEADING = "Submitted";
const CONFIRMATION_LINE = "A member of The Front Porch will contact you soon";
const SEND_ERROR = "Your application could not be sent. Please try again.";

const EMAIL_HINT = "example@example.com";
const PHONE_HINT = "Please enter a valid phone number.";
const PHONE_FORMAT = "Format: (###) ###-####.";

const DISCLAIMER_REFERRAL =
  "Only information necessary for referrals should be shared. Declining to authorize sharing does not prevent you from submitting this application.";
const DISCLAIMER_ASSISTANCE = "Submitting an application does not guarantee assistance.";

type ErrorKey =
  | "first"
  | "last"
  | "email"
  | "phone"
  | "city"
  | "branch"
  | "discharge"
  | "support"
  | "urgency"
  | "needs"
  | "consentContact"
  | "consentAccuracy";

const ERROR_ORDER: ErrorKey[] = [
  "first",
  "last",
  "email",
  "phone",
  "city",
  "branch",
  "discharge",
  "support",
  "urgency",
  "needs",
  "consentContact",
  "consentAccuracy",
];

const FIELD_IDS: Record<ErrorKey, string> = {
  first: "applicant-first-name",
  last: "applicant-last-name",
  email: "applicant-email",
  phone: "applicant-phone",
  city: "applicant-city",
  branch: "branch-of-service",
  discharge: "discharge-type",
  support: "support-sought",
  urgency: "need-urgency",
  needs: "current-needs",
  consentContact: "consent-contact",
  consentAccuracy: "consent-accuracy",
};

function formatPhone(value: string) {
  let digits = value.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
  digits = digits.slice(0, 10);
  if (digits.length < 4) return digits ? `(${digits}` : "";
  if (digits.length < 7) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

function isCompletePhone(value: string) {
  return /^\(\d{3}\) \d{3}-\d{4}$/.test(value);
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function describedBy(...ids: Array<string | false | undefined>) {
  const value = ids.filter(Boolean).join(" ");
  return value || undefined;
}

function RequiredMark() {
  return (
    <>
      <span aria-hidden="true" className={styles.asterisk}> *</span>
      <span className={styles.srOnly}> required</span>
    </>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className={styles.fieldError}>
      {message}
    </p>
  );
}

function CrisisNotice() {
  return (
    <section className={styles.crisis} aria-labelledby="crisis-heading">
      <h2 id="crisis-heading">IMPORTANT — CRISIS & EMERGENCY ASSISTANCE</h2>
      <p>
        This application is not an emergency response portal and is not monitored 24/7. If you are experiencing a mental health crisis, emotional distress, thoughts of suicide, or need immediate crisis support, contact the Veterans Crisis Line 24/7 by dialing{" "}
        <strong><a href="tel:988">988 and pressing 1</a></strong>, texting <strong><a href="sms:838255">838255</a></strong>, or visiting{" "}
        <a href="https://VeteransCrisisLine.net" target="_blank" rel="noreferrer">VeteransCrisisLine.net</a>. If you or someone else is in immediate physical danger or experiencing a medical emergency, call <strong><a href="tel:911">911</a></strong>. Do not wait for a response to this application to seek emergency assistance.
      </p>
    </section>
  );
}

export function RequestSupportForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const confirmationRef = useRef<HTMLDivElement>(null);
  const fieldRefs = useRef<Partial<Record<ErrorKey, HTMLElement | null>>>({});
  const otherInputRef = useRef<HTMLInputElement>(null);
  const otherWasShown = useRef(false);
  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const baseId = useId();

  const [phone, setPhone] = useState("");
  const [branches, setBranches] = useState<string[]>([]);
  const [support, setSupport] = useState<string[]>([]);
  const [otherSupport, setOtherSupport] = useState(false);
  const [otherText, setOtherText] = useState("");
  const [discharge, setDischarge] = useState("");
  const [urgency, setUrgency] = useState("");
  const [referral, setReferral] = useState("");
  const [consentContact, setConsentContact] = useState(false);
  const [consentAccuracy, setConsentAccuracy] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [errors, setErrors] = useState<Partial<Record<ErrorKey, string>>>({});
  const [sendError, setSendError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function clearError(key: ErrorKey) {
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function toggleValue(list: string[], value: string, checked: boolean) {
    return checked ? [...list, value] : list.filter((item) => item !== value);
  }

  function validate(form: HTMLFormElement) {
    const data = new FormData(form);
    const nextErrors: Partial<Record<ErrorKey, string>> = {};
    const first = String(data.get(LABELS.first) ?? "").trim();
    const last = String(data.get(LABELS.last) ?? "").trim();
    const email = String(data.get(LABELS.email) ?? "").trim();
    const phoneValue = formatPhone(String(data.get(LABELS.phone) ?? ""));
    const city = String(data.get(LABELS.city) ?? "").trim();
    const needs = String(data.get(LABELS.needs) ?? "").trim();

    if (!first) nextErrors.first = "Enter your first name.";
    if (!last) nextErrors.last = "Enter your last name.";
    if (!email || !isValidEmail(email)) nextErrors.email = "Enter a valid email address.";
    if (!isCompletePhone(phoneValue)) nextErrors.phone = `${PHONE_HINT} ${PHONE_FORMAT}`;
    if (!city) nextErrors.city = "Enter your city or county in Kentucky.";
    if (data.getAll(LABELS.branch).length === 0) nextErrors.branch = "Select at least one branch of service.";
    if (!String(data.get(LABELS.discharge) ?? "")) nextErrors.discharge = "Select a discharge type.";
    if (data.getAll(LABELS.support).length === 0) nextErrors.support = "Select the support you are seeking.";
    if (!String(data.get(LABELS.urgency) ?? "")) nextErrors.urgency = "Select how urgent your current need is.";
    if (!needs) nextErrors.needs = "Describe your current needs and the assistance you are requesting.";
    if (!data.get(LABELS.consentContact)) nextErrors.consentContact = "This consent is required.";
    if (!data.get(LABELS.consentAccuracy)) nextErrors.consentAccuracy = "This acknowledgment is required.";

    return nextErrors;
  }

  function buildPayload(form: HTMLFormElement) {
    const data = new FormData(form);
    const payload: Record<string, string> = {};

    for (const [key, value] of data.entries()) {
      if (typeof value !== "string") continue;
      const trimmed = key === LABELS.needs ? value.trim() : value.replace(/[^\S\n]+/g, " ").trim();
      if (!trimmed && (key === LABELS.from || key === LABELS.to || key === LABELS.other)) continue;
      payload[key] = payload[key] ? `${payload[key]}, ${trimmed}` : trimmed;
    }

    const first = payload[LABELS.first] ?? "";
    const last = payload[LABELS.last] ?? "";
    if (payload[LABELS.phone]) payload[LABELS.phone] = formatPhone(payload[LABELS.phone]);
    payload._subject = `Veteran Assistance & Support Application: ${first} ${last}`;
    payload._template = "table";
    payload._captcha = "false";
    if (!payload._honey) payload._honey = "";
    return payload;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const form = event.currentTarget;
    const nextErrors = validate(form);
    setErrors(nextErrors);
    setSendError(false);

    if (Object.keys(nextErrors).length > 0) {
      const firstInvalid = ERROR_ORDER.find((key) => nextErrors[key]);
      requestAnimationFrame(() => {
        if (firstInvalid) fieldRefs.current[firstInvalid]?.focus();
        else errorSummaryRef.current?.focus();
      });
      return;
    }

    const payload = buildPayload(form);
    if (payload._honey) {
      setSubmitted(true);
      requestAnimationFrame(() => confirmationRef.current?.focus());
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(FORMSUBMIT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });
      const body = await response.json().catch(() => null) as { success?: boolean | string } | null;
      const accepted = body?.success === undefined || body.success === true || body.success === "true";
      if (!response.ok || !accepted) throw new Error("FormSubmit request failed");
      setSubmitted(true);
      requestAnimationFrame(() => confirmationRef.current?.focus());
    } catch {
      setSendError(true);
    } finally {
      setSubmitting(false);
    }
  }

  function showOtherField(checked: boolean) {
    setOtherSupport(checked);
    if (!checked) setOtherText("");
    clearError("support");
  }

  useEffect(() => {
    if (otherSupport && !otherWasShown.current) otherInputRef.current?.focus();
    otherWasShown.current = otherSupport;
  }, [otherSupport]);

  const errorEntries = ERROR_ORDER.filter((key) => errors[key]);
  const phoneHintId = `${baseId}-phone-hint`;
  const phoneFormatId = `${baseId}-phone-format`;
  const emailHintId = `${baseId}-email-hint`;

  if (submitted) {
    return (
      <main className={styles.page}>
        <header className={styles.hero}>
          <div className={styles.heroInner}>
            <h1>{TITLE}</h1>
            <p>{SUBTITLE}</p>
          </div>
        </header>
        <div className={styles.content}>
          <div ref={confirmationRef} className={styles.confirmation} role="status" tabIndex={-1}>
            <h2 className={styles.confirmationHeading}>{CONFIRMATION_HEADING}</h2>
            <p className={styles.confirmationLead}>{CONFIRMATION_LINE}</p>
            <CrisisNotice />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <h1>{TITLE}</h1>
          <p>{SUBTITLE}</p>
        </div>
      </header>

      <div className={styles.content}>
        <CrisisNotice />

        <form ref={formRef} className={styles.form} onSubmit={onSubmit} noValidate>
          {errorEntries.length > 0 && (
            <div ref={errorSummaryRef} className={styles.errorSummary} role="alert" tabIndex={-1}>
              <p>Please correct the following:</p>
              <ul>
                {errorEntries.map((key) => (
                  <li key={key}>
                    <a href={`#${FIELD_IDS[key]}`}>{errors[key]}</a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {sendError && (
            <p className={styles.sendError} role="alert">
              {SEND_ERROR}
            </p>
          )}

          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>
              {LABELS.applicant}
              <RequiredMark />
            </legend>
            <div className={styles.split}>
              <div>
                <label className={styles.label} htmlFor={FIELD_IDS.first}>{LABELS.first}</label>
                <input
                  ref={(node) => { fieldRefs.current.first = node; }}
                  id={FIELD_IDS.first}
                  name={LABELS.first}
                  className={errors.first ? styles.invalid : undefined}
                  autoComplete="given-name"
                  aria-required="true"
                  aria-invalid={errors.first ? true : undefined}
                  aria-describedby={describedBy(errors.first && `${FIELD_IDS.first}-error`)}
                  value={firstName}
                  onChange={(event) => {
                    setFirstName(event.target.value);
                    clearError("first");
                  }}
                />
                <FieldError id={`${FIELD_IDS.first}-error`} message={errors.first} />
              </div>
              <div>
                <label className={styles.label} htmlFor={FIELD_IDS.last}>{LABELS.last}</label>
                <input
                  ref={(node) => { fieldRefs.current.last = node; }}
                  id={FIELD_IDS.last}
                  name={LABELS.last}
                  className={errors.last ? styles.invalid : undefined}
                  autoComplete="family-name"
                  aria-required="true"
                  aria-invalid={errors.last ? true : undefined}
                  aria-describedby={describedBy(errors.last && `${FIELD_IDS.last}-error`)}
                  value={lastName}
                  onChange={(event) => {
                    setLastName(event.target.value);
                    clearError("last");
                  }}
                />
                <FieldError id={`${FIELD_IDS.last}-error`} message={errors.last} />
              </div>
            </div>
          </fieldset>

          <div>
            <label className={styles.label} htmlFor={FIELD_IDS.email}>
              {LABELS.email}
              <RequiredMark />
            </label>
            <input
              ref={(node) => { fieldRefs.current.email = node; }}
              id={FIELD_IDS.email}
              name={LABELS.email}
              type="email"
              inputMode="email"
              autoComplete="email"
              className={errors.email ? styles.invalid : undefined}
              aria-required="true"
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={describedBy(emailHintId, errors.email && `${FIELD_IDS.email}-error`)}
              onChange={() => clearError("email")}
            />
            <p id={emailHintId} className={styles.hint}>{EMAIL_HINT}</p>
            <FieldError id={`${FIELD_IDS.email}-error`} message={errors.email} />
          </div>

          <div>
            <label className={styles.label} htmlFor={FIELD_IDS.phone}>
              {LABELS.phone}
              <RequiredMark />
            </label>
            <input
              ref={(node) => { fieldRefs.current.phone = node; }}
              id={FIELD_IDS.phone}
              name={LABELS.phone}
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              className={errors.phone ? styles.invalid : undefined}
              aria-required="true"
              aria-invalid={errors.phone ? true : undefined}
              aria-describedby={describedBy(phoneHintId, phoneFormatId, errors.phone && `${FIELD_IDS.phone}-error`)}
              value={phone}
              onChange={(event) => {
                setPhone(formatPhone(event.target.value));
                clearError("phone");
              }}
            />
            <p id={phoneHintId} className={styles.hint}>{PHONE_HINT}</p>
            <p id={phoneFormatId} className={styles.srOnly}>{PHONE_FORMAT}</p>
            <FieldError id={`${FIELD_IDS.phone}-error`} message={errors.phone} />
          </div>

          <div>
            <label className={styles.label} htmlFor={FIELD_IDS.city}>
              {LABELS.city}
              <RequiredMark />
            </label>
            <input
              ref={(node) => { fieldRefs.current.city = node; }}
              id={FIELD_IDS.city}
              name={LABELS.city}
              autoComplete="address-level2"
              className={errors.city ? styles.invalid : undefined}
              aria-required="true"
              aria-invalid={errors.city ? true : undefined}
              aria-describedby={describedBy(errors.city && `${FIELD_IDS.city}-error`)}
              onChange={() => clearError("city")}
            />
            <FieldError id={`${FIELD_IDS.city}-error`} message={errors.city} />
          </div>

          <fieldset
            ref={(node) => { fieldRefs.current.branch = node; }}
            id={FIELD_IDS.branch}
            className={styles.fieldset}
            tabIndex={-1}
            aria-required="true"
            aria-invalid={errors.branch ? true : undefined}
            aria-describedby={describedBy(errors.branch && `${FIELD_IDS.branch}-error`)}
          >
            <legend className={styles.legend}>
              {LABELS.branch}
              <RequiredMark />
            </legend>
            <div className={styles.choices}>
              {BRANCHES.map((branch) => (
                <label className={styles.choice} key={branch}>
                  <input
                    type="checkbox"
                    name={LABELS.branch}
                    value={branch}
                    checked={branches.includes(branch)}
                    onChange={(event) => {
                      setBranches((current) => toggleValue(current, branch, event.target.checked));
                      clearError("branch");
                    }}
                  />
                  <span>{branch}</span>
                </label>
              ))}
            </div>
            <FieldError id={`${FIELD_IDS.branch}-error`} message={errors.branch} />
          </fieldset>

          <div className={styles.split}>
            <div>
              <label className={styles.label} htmlFor="service-from">{LABELS.from}</label>
              <select id="service-from" name={LABELS.from} defaultValue="">
                <option value="">Please Select</option>
                {SERVICE_YEARS.map((year) => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={styles.label} htmlFor="service-to">{LABELS.to}</label>
              <select id="service-to" name={LABELS.to} defaultValue="">
                <option value="">Please Select</option>
                {SERVICE_YEARS.map((year) => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
          </div>

          <fieldset
            ref={(node) => { fieldRefs.current.discharge = node; }}
            id={FIELD_IDS.discharge}
            className={styles.fieldset}
            tabIndex={-1}
            aria-required="true"
            aria-invalid={errors.discharge ? true : undefined}
            aria-describedby={describedBy(errors.discharge && `${FIELD_IDS.discharge}-error`)}
          >
            <legend className={styles.legend}>
              {LABELS.discharge}
              <RequiredMark />
            </legend>
            <div className={styles.choices} role="radiogroup" aria-required="true">
              {DISCHARGE_TYPES.map((option) => (
                <label className={styles.choice} key={option}>
                  <input
                    type="radio"
                    name={LABELS.discharge}
                    value={option}
                    checked={discharge === option}
                    onChange={() => {
                      setDischarge(option);
                      clearError("discharge");
                    }}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
            <FieldError id={`${FIELD_IDS.discharge}-error`} message={errors.discharge} />
          </fieldset>

          <fieldset
            ref={(node) => { fieldRefs.current.support = node; }}
            id={FIELD_IDS.support}
            className={styles.fieldset}
            tabIndex={-1}
            aria-required="true"
            aria-invalid={errors.support ? true : undefined}
            aria-describedby={describedBy(errors.support && `${FIELD_IDS.support}-error`)}
          >
            <legend className={styles.legend}>
              {LABELS.support}
              <RequiredMark />
            </legend>
            <div className={styles.choices}>
              {SUPPORT_OPTIONS.map((option) => (
                <label className={styles.choice} key={option}>
                  <input
                    type="checkbox"
                    name={LABELS.support}
                    value={option}
                    checked={support.includes(option)}
                    onChange={(event) => {
                      setSupport((current) => toggleValue(current, option, event.target.checked));
                      clearError("support");
                    }}
                  />
                  <span>{option}</span>
                </label>
              ))}
              <div className={styles.choice}>
                <label className={styles.choiceLabel}>
                  <input
                    type="checkbox"
                    name={LABELS.support}
                    value={LABELS.other}
                    checked={otherSupport}
                    onChange={(event) => showOtherField(event.target.checked)}
                  />
                  <span>{LABELS.other}</span>
                </label>
                {otherSupport && (
                  <input
                    ref={otherInputRef}
                    className={styles.otherInput}
                    name={LABELS.other}
                    aria-label={LABELS.other}
                    value={otherText}
                    onChange={(event) => setOtherText(event.target.value)}
                  />
                )}
              </div>
            </div>
            <FieldError id={`${FIELD_IDS.support}-error`} message={errors.support} />
          </fieldset>

          <fieldset
            ref={(node) => { fieldRefs.current.urgency = node; }}
            id={FIELD_IDS.urgency}
            className={styles.fieldset}
            tabIndex={-1}
            aria-required="true"
            aria-invalid={errors.urgency ? true : undefined}
            aria-describedby={describedBy(errors.urgency && `${FIELD_IDS.urgency}-error`)}
          >
            <legend className={styles.legend}>
              {LABELS.urgency}
              <RequiredMark />
            </legend>
            <div className={styles.choices} role="radiogroup" aria-required="true">
              {URGENCY_OPTIONS.map((option) => (
                <label className={styles.choice} key={option}>
                  <input
                    type="radio"
                    name={LABELS.urgency}
                    value={option}
                    checked={urgency === option}
                    onChange={() => {
                      setUrgency(option);
                      clearError("urgency");
                    }}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
            <FieldError id={`${FIELD_IDS.urgency}-error`} message={errors.urgency} />
          </fieldset>

          <div>
            <label className={styles.label} htmlFor={FIELD_IDS.needs}>
              {LABELS.needs}
              <RequiredMark />
            </label>
            <textarea
              ref={(node) => { fieldRefs.current.needs = node; }}
              id={FIELD_IDS.needs}
              name={LABELS.needs}
              rows={6}
              className={errors.needs ? styles.invalid : undefined}
              aria-required="true"
              aria-invalid={errors.needs ? true : undefined}
              aria-describedby={describedBy(errors.needs && `${FIELD_IDS.needs}-error`)}
              onChange={() => clearError("needs")}
            />
            <FieldError id={`${FIELD_IDS.needs}-error`} message={errors.needs} />
          </div>

          <div>
            <label className={styles.choice} htmlFor={FIELD_IDS.consentContact}>
              <input
                ref={(node) => { fieldRefs.current.consentContact = node; }}
                id={FIELD_IDS.consentContact}
                type="checkbox"
                name={LABELS.consentContact}
                value="Yes"
                checked={consentContact}
                aria-required="true"
                aria-invalid={errors.consentContact ? true : undefined}
                aria-describedby={describedBy(errors.consentContact && `${FIELD_IDS.consentContact}-error`)}
                onChange={(event) => {
                  setConsentContact(event.target.checked);
                  clearError("consentContact");
                }}
              />
              <span>
                {LABELS.consentContact}
                <RequiredMark />
              </span>
            </label>
            <FieldError id={`${FIELD_IDS.consentContact}-error`} message={errors.consentContact} />
          </div>

          <div>
            <label className={styles.choice} htmlFor={FIELD_IDS.consentAccuracy}>
              <input
                ref={(node) => { fieldRefs.current.consentAccuracy = node; }}
                id={FIELD_IDS.consentAccuracy}
                type="checkbox"
                name={LABELS.consentAccuracy}
                value="Yes"
                checked={consentAccuracy}
                aria-required="true"
                aria-invalid={errors.consentAccuracy ? true : undefined}
                aria-describedby={describedBy(errors.consentAccuracy && `${FIELD_IDS.consentAccuracy}-error`)}
                onChange={(event) => {
                  setConsentAccuracy(event.target.checked);
                  clearError("consentAccuracy");
                }}
              />
              <span>
                {LABELS.consentAccuracy}
                <RequiredMark />
              </span>
            </label>
            <FieldError id={`${FIELD_IDS.consentAccuracy}-error`} message={errors.consentAccuracy} />
          </div>

          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>{LABELS.referral}</legend>
            <div className={styles.choices} role="radiogroup">
              {REFERRAL_OPTIONS.map((option) => (
                <label className={styles.choice} key={option}>
                  <input
                    type="radio"
                    name={LABELS.referral}
                    value={option}
                    checked={referral === option}
                    onChange={() => setReferral(option)}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <p className={styles.disclaimer}>{DISCLAIMER_REFERRAL}</p>
          <p className={styles.disclaimer}>{DISCLAIMER_ASSISTANCE}</p>

          <div className={styles.honeypot} aria-hidden="true">
            <label>
              Company
              <input type="text" name="_honey" tabIndex={-1} autoComplete="off" defaultValue="" />
            </label>
          </div>

          <input type="hidden" name="_template" value="table" />
          <input type="hidden" name="_captcha" value="false" />
          <input type="hidden" name="_subject" value={`Veteran Assistance & Support Application: ${firstName.trim()} ${lastName.trim()}`} />

          <button type="submit" className={styles.submit} disabled={submitting} aria-busy={submitting || undefined}>
            Submit Application
          </button>
        </form>
      </div>
    </main>
  );
}
