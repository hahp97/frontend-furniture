"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Mail } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

export function FooterNewsletter() {
  const [complete, setComplete] = useState(false);

  function previewSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.currentTarget.reset();
    setComplete(true);
  }

  return (
    <section aria-labelledby="newsletter-heading" className="relative w-full min-w-0 max-w-xl">
      <h2 id="newsletter-heading" className="flex min-h-10 items-center gap-2.5 pr-24 text-xl font-medium tracking-tight sm:pr-0 sm:text-2xl">
        <Mail aria-hidden="true" className="size-5 shrink-0 text-primary" strokeWidth={1.5} />
        Studio newsletter
      </h2>
      <p id="newsletter-note" role="status" className="mt-1 min-h-5 max-w-[calc(100%-6.5rem)] text-xs leading-relaxed text-muted-foreground sm:max-w-none sm:text-sm">
        {complete ? "Demo complete. Your details stayed on this page." : "Demo sign-up. Your details stay on this page."}
      </p>
      <form
        aria-labelledby="newsletter-heading"
        aria-describedby="newsletter-note"
        method="dialog"
        onSubmit={previewSignup}
        onChange={() => setComplete(false)}
        className="mt-4 grid gap-2 sm:grid-cols-[0.85fr_1.15fr_auto]"
      >
        <Input
          name="name"
          aria-label="Your name"
          placeholder="Your name"
          autoComplete="name"
          required
          pattern=".*\S.*"
          className="h-11 bg-background"
        />
        <Input
          name="email"
          type="email"
          aria-label="Email address"
          placeholder="Email address"
          autoComplete="email"
          required
          className="h-11 bg-background"
        />
        <Button type="submit" className="h-11 justify-self-start rounded-md">
          Sign up <ArrowRight aria-hidden="true" data-icon="inline-end" />
        </Button>
      </form>
    </section>
  );
}
