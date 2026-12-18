import { notFound } from "next/navigation";
import { LEGAL_PAGES_DATA, LEGAL_SLUGS } from "@/data/legalPages.data";
import { LegalPageShell } from "@/components/legal/LegalPageShell";

export function generateStaticParams() {
  return LEGAL_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const doc = LEGAL_PAGES_DATA[slug];
  return {
    title: doc ? `${doc.title} — Commercia` : "Commercia Legal",
  };
}

export default async function LegalDocumentPage({ params }) {
  const { slug } = await params;
  if (!LEGAL_PAGES_DATA[slug]) notFound();
  return <LegalPageShell slug={slug} />;
};