import { useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Calendar,
  Download,
  Mail,
  Github,
  Linkedin,
  MapPin,
} from "lucide-react";
import { LINKS, LOCATION, availability } from "../data/site";
import { api, calendar, resume } from "../config";
import { Stream } from "./Halo";

export function Social() {
  return (
    <div className="social">
      <a aria-label="GitHub" href={LINKS.github}>
        <Github />
      </a>
      <a aria-label="LinkedIn" href={LINKS.linkedin}>
        <Linkedin />
      </a>
      <a aria-label="Email" href="#contact">
        <Mail />
      </a>
    </div>
  );
}
export function Resume() {
  return (
    <a className="btn" href={resume} download>
      <Download /> Download résumé
    </a>
  );
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [feedback, set] = useState("");
  return (
    <div className="copy">
      <button
        type="button"
        aria-label={label}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            set("Copied");
          } catch {
            set("Select and copy the text manually.");
          }
        }}
      >
        {feedback === "Copied" ? <Check /> : <Copy />}
        {label}
      </button>
      <span role="status">{feedback}</span>
    </div>
  );
}

const responses = {
  idle: api
    ? "Your details go to my private inbox so I can reply."
    : "Prepare a draft here, then send it from your email app.",
  sending: "Submitting your message…",
  sent: "Message received. Thank you!",
  failed: "Delivery unconfirmed. Please try email instead.",
  limit: "Too many attempts. Please try again later.",
  draft: "Your draft is ready. Send it from your email app.",
};
type Field = "name" | "email" | "message";
type Errors = Partial<Record<Field, string>>;
function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [status, update] = useState<keyof typeof responses>("idle");
  const [draft, setDraft] = useState({ subject: "", body: "" });
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    const fields = new FormData(form);
    const value = (key: string) => String(fields.get(key) ?? "").trim();
    const data = {
      name: value("name"),
      email: value("email"),
      message: value("message"),
      website: value("website"),
    };
    const invalid: Errors = {};
    if (!data.name) invalid.name = "Enter your name.";
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ||
      !(form.elements.namedItem("email") as HTMLInputElement).validity.valid
    )
      invalid.email = "Enter a valid email address.";
    if (!data.message) invalid.message = "Enter a message.";
    setErrors(invalid);
    const first = Object.keys(invalid)[0];
    if (first) {
      (form.elements.namedItem(first) as HTMLElement).focus();
      return;
    }
    if (!api) {
      setDraft({
        subject: "Portfolio enquiry from " + data.name,
        body: data.message + "\n\n" + data.name + "\n" + data.email,
      });
      update("draft");
      return;
    }
    update("sending");
    try {
      const r = await fetch(api + "/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "omit",
        referrerPolicy: "no-referrer",
        signal: AbortSignal.timeout(10000),
      });
      if (r.status === 429) return update("limit");
      if (r.status !== 204) throw Error();
      form.reset();
      update("sent");
    } catch {
      update("failed");
    }
  }
  function validation(key: Field) {
    return {
      name: key,
      required: true,
      "aria-invalid": !!errors[key],
      "aria-describedby": errors[key] ? key + "-error" : undefined,
      onChange: () => {
        if (status !== "sending") update("idle");
        if (errors[key]) setErrors({ ...errors, [key]: undefined });
      },
    };
  }
  return (
    <form className="contact-form" noValidate onSubmit={submit}>
      <fieldset disabled={status === "sending"}>
        <legend className="sr-only">Contact Dinesh</legend>
        <div className="fields">
          <label>
            Your name
            <input {...validation("name")} autoComplete="name" maxLength={80} />
            {errors.name && <span id="name-error">{errors.name}</span>}
          </label>
          <label>
            Email address
            <input
              {...validation("email")}
              type="email"
              autoComplete="email"
              maxLength={254}
            />
            {errors.email && <span id="email-error">{errors.email}</span>}
          </label>
        </div>
        <label hidden>
          Leave empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
        <label>
          Message
          <textarea {...validation("message")} rows={5} maxLength={1200} />
          {errors.message && <span id="message-error">{errors.message}</span>}
        </label>
        <button className="btn primary">
          {!api
            ? "Prepare email"
            : status === "sending"
              ? "Sending…"
              : "Send message"}{" "}
          <ArrowUpRight />
        </button>
      </fieldset>
      <p role="status">{responses[status]}</p>
      {status === "draft" && (
        <div className="draft">
          <strong>{draft.subject}</strong>
          <p>{draft.body}</p>
          <a
            className="text"
            href={
              "mailto:" +
              LINKS.email +
              "?subject=" +
              encodeURIComponent(draft.subject) +
              "&body=" +
              encodeURIComponent(draft.body)
            }
          >
            Open email app <ArrowUpRight />
          </a>
          <CopyButton text={draft.body} label="Copy draft" />
        </div>
      )}
    </form>
  );
}

export default function Contact() {
  return (
    <section className="cta" id="contact" aria-labelledby="contact-title">
      <div className="cluster">
        <Stream id="closing" />
        <div className="eyebrow">Contact</div>
        <h2 id="contact-title">
          Let’s build <b>something</b> together.
        </h2>
        {availability && <p>{availability}</p>}
        <div className="email">
          <a href={"mailto:" + LINKS.email}>{LINKS.email}</a>
          <CopyButton label="Copy email" text={LINKS.email} />
        </div>
        <div className="byline">
          <div className="social">
            <a aria-label="GitHub" href={LINKS.github}>
              <Github />
            </a>
            <a aria-label="LinkedIn" href={LINKS.linkedin}>
              <Linkedin />
            </a>
          </div>
          <span>
            <MapPin />
            {LOCATION}
          </span>
        </div>
        <div className="resume-actions">
          <Resume />
          {calendar && (
            <a className="text" href={calendar}>
              <Calendar /> Schedule an interview
            </a>
          )}
        </div>
      </div>
      <ContactForm />
    </section>
  );
}
