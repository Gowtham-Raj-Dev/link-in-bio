"use client";

import { useState } from "react";
import { ArrowUpRight, CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { CONTACT_EMAIL } from "@/lib/constants";
import {
  checkHelpRequest,
  HELP_LIMITS,
  HELP_NEEDS,
  MINISITES_URL,
  sendHelpRequest,
  type HelpNeed,
} from "@/lib/help-request";
import { cn } from "@/lib/utils";

const EMPTY = { name: "", contact: "", business: "", details: "" };

export function HelpRequestForm() {
  const [form, setForm] = useState(EMPTY);
  const [need, setNeed] = useState<HelpNeed>("linkinbio");
  // Hidden from people; bots that fill every field fill this one too.
  const [trap, setTrap] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<{ message: string; offerEmail: boolean } | null>(null);
  const [sent, setSent] = useState(false);

  const update = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setError(null);

    if (trap) {
      setSent(true);
      return;
    }
    const request = { ...form, need };
    const problem = checkHelpRequest(request);
    if (problem) {
      setError({ message: problem, offerEmail: false });
      return;
    }

    setSending(true);
    try {
      await sendHelpRequest(request);
      setSent(true);
      setForm(EMPTY);
    } catch (err) {
      setError({
        message: err instanceof Error ? err.message : "Something went wrong. Please try again.",
        offerEmail: true,
      });
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center py-8 text-center" role="status">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
          <CheckCircle2 className="h-7 w-7" />
        </span>
        <h2 className="mt-4 text-lg font-semibold">Thank you! We got your request.</h2>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          We&apos;ll read it and reply on the WhatsApp number or email you gave us.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setSent(false);
              setNeed("linkinbio");
              setTrap("");
            }}
          >
            Send another request
          </Button>
          <a href={MINISITES_URL} target="_blank" rel="noopener noreferrer">
            <Button type="button" variant="ghost" className="gap-1.5">
              Look at MiniSites <ArrowUpRight className="h-4 w-4" />
            </Button>
          </a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="help-name">Your name</Label>
          <Input
            id="help-name"
            required
            autoComplete="name"
            maxLength={HELP_LIMITS.name}
            value={form.name}
            onChange={update("name")}
            placeholder="Your name"
          />
        </div>
        <div>
          <Label htmlFor="help-contact">WhatsApp or email</Label>
          <Input
            id="help-contact"
            required
            autoComplete="email"
            maxLength={HELP_LIMITS.contact}
            value={form.contact}
            onChange={update("contact")}
            placeholder="+91 98765 43210 or you@example.com"
          />
        </div>
      </div>

      <fieldset>
        <legend className="mb-1.5 block text-sm font-medium text-foreground">What do you need?</legend>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="What do you need?">
          {HELP_NEEDS.map((option) => {
            const active = need === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setNeed(option.value)}
                className={cn(
                  "cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                  active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div>
        <Label htmlFor="help-business">
          Business name or type <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Input
          id="help-business"
          maxLength={HELP_LIMITS.business}
          value={form.business}
          onChange={update("business")}
          placeholder="e.g. Priya Bakes, home bakery"
        />
      </div>

      <div>
        <Label htmlFor="help-details">
          Details <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Textarea
          id="help-details"
          rows={5}
          maxLength={HELP_LIMITS.details}
          value={form.details}
          onChange={update("details")}
          placeholder="Which links should go on your page, your Instagram or YouTube handle, colours you like, anything else we should know."
        />
      </div>

      {/* Honeypot: off-screen and skipped by keyboards and screen readers. */}
      <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
        <label htmlFor="help-website">Leave this empty</label>
        <input
          id="help-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={trap}
          onChange={(e) => setTrap(e.target.value)}
        />
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
          {error.message}
          {error.offerEmail && (
            <>
              {" "}You can also email us at{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium underline">
                {CONTACT_EMAIL}
              </a>
              .
            </>
          )}
        </p>
      )}

      <Button type="submit" disabled={sending} className="w-full sm:w-auto">
        {sending ? (
          "Sending..."
        ) : (
          <>
            <Send className="h-4 w-4" /> Send my request
          </>
        )}
      </Button>
      <p className="text-xs text-muted-foreground">
        We only use these details to reply to your request.
      </p>
    </form>
  );
}
