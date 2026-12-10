"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { porchAnswer, type ChatAnswer, type ChatLink } from "@/lib/porch-chat";
import type { VeteranResourceCategory } from "@/lib/veteran-resources/types";
import styles from "./porch-chat.module.css";

const prompts = ["Find local help", "Veteran discounts", "VA forms", "Upcoming events"];
const icon = "/porch-chat.webp";

function Links({ items }: { items?: ChatLink[] }) {
  if (!items?.length) return null;
  return <div className={styles.links}>
    {items.map(({ label, href }) => <a key={href} href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noreferrer" : undefined}>{label}</a>)}
  </div>;
}

export function PorchChat() {
  const dialog = useRef<HTMLDialogElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const directory = useRef<Promise<VeteranResourceCategory[]> | null>(null);
  const previous = useRef("");
  const busy = useRef(false);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [messages, setMessages] = useState<{ question: string; answer?: ChatAnswer }[]>([]);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, pending, open]);

  function show() {
    dialog.current?.showModal();
    setOpen(true);
    heading.current?.focus();
  }

  function close() {
    setOpen(false);
    launcher.current?.focus();
  }

  async function send(message: string) {
    const question = message.trim();
    if (!question || busy.current) return;
    busy.current = true;
    setPending(true);
    setInput("");
    const displayQuestion = question.replace(/\b(?:\d{3}[- ]\d{2}[- ]\d{4}|\d{9})\b/g, "[removed]");
    setMessages((current) => [...current.slice(-11), { question: displayQuestion }]);

    const history = previous.current;
    let answer = porchAnswer(question, [], history);
    if (answer.links?.some(({ href }) => href === "/veteran-resources")) {
      directory.current ??= fetch("/api/veteran-resources", { signal: AbortSignal.timeout(6500) }).then(async (response) => {
        if (!response.ok) throw new Error("Directory unavailable");
        return await response.json() as VeteranResourceCategory[];
      });
      try {
        answer = porchAnswer(question, await directory.current, history);
      } catch {
        directory.current = null;
        answer = {
          text: "I couldn’t load the directory right now. You can open it directly, ask me to try again, or send a support request to The Front Porch.",
          links: [{ label: "Open the resource directory", href: "/veteran-resources" }, { label: "Request support", href: "/request-support" }],
        };
      }
    }
    if (question === displayQuestion) {
      previous.current = answer.needsLocation ? question : "";
    }
    setMessages((current) => current.map((item, index) => index === current.length - 1 ? { ...item, answer } : item));
    busy.current = false;
    setPending(false);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(input);
  }

  return <>
    <button ref={launcher} type="button" className={styles.launcher} onClick={show}
      aria-label="Open The Front Porch chat" aria-haspopup="dialog" aria-controls="porch-chat" aria-expanded={open}>
      <span className={styles.launcherHint} aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.4-3.4A7.5 7.5 0 1 1 20 11.5Z" />
          <path d="M9 12h.01M12.5 12h.01M16 12h.01" strokeWidth="2.5" />
        </svg>
        Chat
      </span>
      <span className={styles.launcherChair}><Image src={icon} alt="" width={64} height={64} /></span>
    </button>
    <dialog ref={dialog} id="porch-chat" className={styles.panel} aria-labelledby="porch-chat-title" onClose={close}>
      <header className={styles.header}>
        <Image src={icon} alt="" width={38} height={38} />
        <h2 id="porch-chat-title" ref={heading} tabIndex={-1}>Ask The Front Porch</h2>
        <button type="button" aria-label="Close chat" onClick={() => dialog.current?.close()}>×</button>
      </header>
      <div ref={log} className={styles.history} role="log" aria-label="Chat messages" aria-live="polite">
        <p className={styles.welcome}>Hi. I can help you find veteran resources in Southeastern Kentucky, look up VA forms, and find discounts or event calendars.</p>
        {!messages.length && <div className={styles.prompts}>
          {prompts.map((prompt) => <button type="button" key={prompt} onClick={() => void send(prompt)}>{prompt}</button>)}
        </div>}
        {messages.map(({ question, answer }, index) => <div className={styles.turn} key={index}>
          <p className={styles.question}>{question}</p>
          {answer && <div className={styles.reply}>
            <p>{answer.text}</p>
            {answer.cards?.map(({ title, detail, links }) => <article key={`${title}-${detail}`} className={styles.card}>
              <strong>{title}</strong>
              <p>{detail}</p>
              <Links items={links} />
            </article>)}
            <Links items={answer.links} />
          </div>}
        </div>)}
        {pending && <p>Checking sources…</p>}
      </div>
      <form className={styles.composer} onSubmit={submit}>
        <div>
          <input aria-label="Your message" aria-describedby="porch-chat-privacy" value={input} onChange={(event) => setInput(event.target.value)}
            maxLength={400} placeholder="Type your question…" />
          <button type="submit" disabled={pending || !input.trim()}>Send</button>
        </div>
        <small id="porch-chat-privacy">Keep personal records and ID numbers out of chat.</small>
      </form>
    </dialog>
  </>;
}
