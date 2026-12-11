"use client";

import { useEffect, useState, type FormEvent } from "react";
import { isFeatured, LotCard, slots, type LotDraft } from "../LotCard";
import styles from "../auction.module.css";

const blank = (slot: number): LotDraft => ({ slot, title: "", description: "", startingBidCents: 0, photoAlt: "" });
const maxImageBytes = 8 * 1024 * 1024;
const fileTypes = ["image/jpeg", "image/png", "image/webp"];

function openDraftStore(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("front-porch-auction-preview", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("drafts", { keyPath: "slot" });
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

async function readDraft(slot: number): Promise<LotDraft | undefined> {
  const db = await openDraftStore();
  try {
    return await new Promise((resolve, reject) => {
      const request = db.transaction("drafts").objectStore("drafts").get(slot);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } finally {
    db.close();
  }
}

async function saveDraft(draft: LotDraft) {
  const db = await openDraftStore();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction("drafts", "readwrite");
      transaction.oncomplete = () => resolve();
      transaction.onabort = transaction.onerror = () => reject(transaction.error);
      transaction.objectStore("drafts").put(draft);
    });
  } finally {
    db.close();
  }
}

function toCents(value: string) {
  if (!/^\d{1,6}(?:\.\d{1,2})?$/.test(value)) return null;
  const [whole, fraction = ""] = value.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}

function LotEditor({ slot }: { slot: number }) {
  const [draft, setDraft] = useState<LotDraft>();
  const [photoUrl, setPhotoUrl] = useState("");
  const [notice, setNotice] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let current = true;
    readDraft(slot).then(
      saved => { if (current) { setDraft(saved ?? blank(slot)); setReady(true); } },
      () => { if (current) setNotice("This browser could not open the local draft store."); },
    );
    return () => { current = false; };
  }, [slot]);

  const photo = draft?.photo;
  useEffect(() => {
    if (!photo) return;
    const url = URL.createObjectURL(photo);
    // Apply the browser-generated URL asynchronously, then revoke it when replaced.
    const frame = requestAnimationFrame(() => setPhotoUrl(url));
    return () => {
      cancelAnimationFrame(frame);
      URL.revokeObjectURL(url);
    };
  }, [photo]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const title = String(values.get("title") ?? "").trim();
    const description = String(values.get("description") ?? "").trim();
    const cents = toCents(String(values.get("startingBid") ?? "").trim());
    const file = values.get("photo");
    const photoAlt = String(values.get("photoAlt") ?? "").trim();
    const newPhoto = file instanceof File && file.size ? file : null;
    if (!title || !description || cents === null || cents < 1) {
      setNotice("Enter an item name, description, and a starting bid of at least $0.01.");
      return;
    }
    if (newPhoto && (!fileTypes.includes(newPhoto.type) || newPhoto.size > maxImageBytes)) {
      setNotice("Use a JPG, PNG, or WebP image under 8 MB.");
      return;
    }
    if ((newPhoto || photo) && !photoAlt) {
      setNotice("Describe the image so everyone can understand what it shows.");
      return;
    }
    setReady(false);
    try {
      if (newPhoto) {
        const decoded = await createImageBitmap(newPhoto);
        decoded.close();
      }
      const saved = { slot, title, description, startingBidCents: cents, photo: newPhoto ?? photo, photoAlt };
      await saveDraft(saved);
      setDraft(saved);
      if (newPhoto) (form.elements.namedItem("photo") as HTMLInputElement).value = "";
      setNotice("Draft saved in this browser. Nothing was published.");
    } catch {
      setNotice("Couldn’t save this draft. Check your image and browser storage, then try again.");
    } finally {
      setReady(true);
    }
  }

  if (!draft) return <p role="status">{notice || "Loading draft…"}</p>;
  return (
    <div className={styles.editorLayout}>
      <form onSubmit={submit} className={styles.editorForm}>
        <fieldset disabled={!ready} className={styles.editorForm}>
          <label>Item name<input name="title" maxLength={100} defaultValue={draft.title} required /></label>
          <label>Item description<textarea name="description" maxLength={2500} rows={5} defaultValue={draft.description} required /></label>
          <label>Starting bid (USD)<input name="startingBid" inputMode="decimal" placeholder="0.00" defaultValue={draft.startingBidCents ? (draft.startingBidCents / 100).toFixed(2) : ""} required /></label>
          <label>Item photo<input name="photo" type="file" accept={fileTypes.join(",")} /></label>
          <label>Image description<input name="photoAlt" maxLength={180} defaultValue={draft.photoAlt} /></label>
          <button type="submit">Save local draft</button>
        </fieldset>
        <p className={styles.editorStatus} role="status">{notice}</p>
      </form>
      <div>
        <h2>Card preview</h2>
        <LotCard slot={slot} draft={draft.title ? draft : undefined} photoUrl={photo ? photoUrl : undefined} />
        {draft.description && <p className={styles.savedDescription}>{draft.description}</p>}
      </div>
    </div>
  );
}

export function DraftEditor() {
  const [slot, setSlot] = useState(1);
  return (
    <>
      <label className={styles.slotPicker}>Choose a lot
        <select value={slot} onChange={event => setSlot(Number(event.target.value))}>
          {slots.map(value => <option key={value} value={value}>Lot {String(value).padStart(2, "0")}{isFeatured(value) ? " · Featured" : ""}</option>)}
        </select>
      </label>
      <LotEditor key={slot} slot={slot} />
    </>
  );
}
