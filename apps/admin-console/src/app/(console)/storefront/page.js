import { StorefrontCustomizer } from "@/components/storefront/StorefrontCustomizer";

export const instant = false;

export const metadata = {
  title: "Storefront & Policies — Commercia Console",
};

export default function StorefrontPage() {
  return <StorefrontCustomizer />;
};