// The contact form: the one way in. A visitor writes, the Worker stores the
// message in D1, and the status line says whether it landed.
"use client";

import { useState, type FormEvent } from "react";
import type { UiStrings } from "@/lib/ui-strings";

type SendState = "idle" | "sending" | "stored" | "error";

export default function ContactForm({ strings: t }: { strings: UiStrings }) {
  const [state, setState] = useState<SendState>("idle");
  const [note, setNote] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setNote(t.formInvalidEmail);
      setState("error");
      return;
    }
    if (!message) {
      setNote(t.formInvalidMessage);
      setState("error");
      return;
    }
    setState("sending");
    setNote("");
    try {
      const reply = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, message }),
      });
      if (!reply.ok) throw new Error(String(reply.status));
      setState("stored");
      setNote(t.formStored);
      form.reset();
    } catch {
      setState("error");
      setNote(t.formError);
    }
  }

  return (
    <form className="form-card" data-shipsite-contact onSubmit={submit} noValidate>
      <label htmlFor="contact-email">
        {t.formEmailLabel}
        <input id="contact-email" className="form-input" name="email" type="email" autoComplete="email" required />
      </label>
      <label htmlFor="contact-message">
        {t.formMessageLabel}
        <textarea id="contact-message" className="form-input" name="message" rows={6} required />
      </label>
      <button type="submit" className="booth-btn" disabled={state === "sending"} aria-busy={state === "sending"}>
        {state === "sending" ? t.formSending : t.formSubmit}
      </button>
      <p className="form-status" data-shipsite-status role="status" aria-live="polite">
        {note}
      </p>
    </form>
  );
}
