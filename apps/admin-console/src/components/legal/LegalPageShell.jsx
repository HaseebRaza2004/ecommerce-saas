"use client";

import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand.config";
import { LEGAL_PAGES_DATA } from "@/data/legalPages.data";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

const NAV_LINKS = [
  { slug: "privacy", label: "Privacy" },
  { slug: "terms", label: "Terms" },
  { slug: "security", label: "Security" },
  { slug: "contact", label: "Support" },
];

export function LegalPageShell({ slug }) {
  const doc = LEGAL_PAGES_DATA[slug] || LEGAL_PAGES_DATA.privacy;

  return (
    <div className="console-canvas min-h-screen px-4 py-8 sm:px-6">
      <div className="animate-fade-in mx-auto max-w-3xl space-y-6 text-start">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/login" className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-brand text-sm font-bold text-brand-ink shadow-xs">
              C
            </span>
            <span className="text-base font-bold text-ink">
              {BRAND_CONFIG.name}
            </span>
          </Link>

          <Link href="/login">
            <Button variant="secondary" size="sm" className="rounded-full">
              <ArrowLeft className="size-3.5 rtl:rotate-180" />
              <span>Back to Sign in</span>
            </Button>
          </Link>
        </header>

        <nav className="flex flex-wrap gap-1.5 rounded-full border border-line bg-surface-subtle/90 p-1 w-fit">
          {NAV_LINKS.map((item) => {
            const active = item.slug === slug;
            return (
              <Link
                key={item.slug}
                href={`/legal/${item.slug}`}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? "bg-brand font-semibold text-brand-ink shadow-xs"
                    : "text-muted hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <Card className="space-y-6 p-6 sm:p-8">
          <div className="space-y-2 border-b border-line pb-5">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-brand">
              <ShieldCheck className="size-4" />
              <span>{doc.updated}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {doc.title}
            </h1>
            <p className="text-sm leading-relaxed text-muted">{doc.intro}</p>
          </div>

          <div className="space-y-5">
            {doc.sections.map((sec) => (
              <section key={sec.heading} className="space-y-1.5">
                <h2 className="text-sm font-semibold text-ink">
                  {sec.heading}
                </h2>
                <p className="text-sm leading-relaxed text-muted">{sec.body}</p>
              </section>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};