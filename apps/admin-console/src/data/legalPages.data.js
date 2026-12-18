export const LEGAL_SLUGS = ["privacy", "terms", "security", "contact"];

export const LEGAL_PAGES_DATA = Object.freeze({
  privacy: {
    title: "Privacy Policy",
    updated: "December 2026",
    intro:
      "Commercia respects your store, staff, and customer data privacy under strict multi-tenant data isolation.",
    sections: [
      {
        heading: "1. Tenant Data Isolation",
        body: "Every merchant workspace is logically isolated by merchant_id in NeonDB PostgreSQL. Staff accounts, order ledgers, and customer records are never shared across stores.",
      },
      {
        heading: "2. Encrypted Identity & Settlement Records",
        body: "Sensitive verification documents (CNIC, live selfies, IBAN) and BYOK payment keys are encrypted at rest using AES-256-GCM and stored in private access-controlled Cloudflare R2 vaults.",
      },
      {
        heading: "3. Session & Cookie Handling",
        body: "Authentication tokens are stored exclusively in HttpOnly cookies and never in browser localStorage. You may revoke individual or all active device sessions at any time from Workspace Settings.",
      },
    ],
  },
  terms: {
    title: "Terms of Service",
    updated: "December 2026",
    intro:
      "By creating or operating a merchant console account on Commercia, you agree to the following platform terms.",
    sections: [
      {
        heading: "1. Merchant Responsibilities",
        body: "Store owners are responsible for product legality, order fulfillment accuracy, staff role assignments, and compliance with regional consumer protection laws including No-Review-Gating.",
      },
      {
        heading: "2. Direct-to-Merchant Payment Settlement",
        body: "Commercia routes checkout transactions directly through your connected BYOK gateways or bank QR accounts. Commercia does not hold merchant sales funds.",
      },
      {
        heading: "3. Subscriptions & Grace Period",
        body: "Platform plans renew according to your chosen monthly or yearly billing cycle. Unpaid renewals receive a 48-hour grace period before temporary storefront suspension.",
      },
    ],
  },
  security: {
    title: "Security & Trust",
    updated: "December 2026",
    intro:
      "Commercia is engineered with a zero-trust, defense-in-depth architecture to safeguard omnichannel commerce.",
    sections: [
      {
        heading: "1. Edge Protection & WAF",
        body: "Traffic is shielded by Cloudflare WAF, strict CORS/CSRF enforcement, payload sanitization, and multi-layered rate limiting across authentication and checkout endpoints.",
      },
      {
        heading: "2. Short-Lived Rotated Sessions",
        body: "Console access tokens expire every 15 minutes with single-use refresh token rotation and automatic theft-reuse revocation backed by Upstash Redis.",
      },
      {
        heading: "3. Granular RBAC + PBAC & Instant Kill Switch",
        body: "Store owners control 16 granular permissions per staff member. Blocking or removing staff immediately invalidates all active devices across web and mobile.",
      },
    ],
  },
  contact: {
    title: "Contact Commercia Support",
    updated: "Available Mon–Sat · 9:00 AM – 9:00 PM PKT",
    intro:
      "Need onboarding help, enterprise migration assistance, or urgent account support? Reach our team directly.",
    sections: [
      {
        heading: "Merchant Support Desk",
        body: "Email us anytime at support@commercia.app with your registered store domain for priority assistance.",
      },
      {
        heading: "Security & Account Recovery",
        body: "If you suspect unauthorized account access, immediately trigger Panic Logout All inside Settings or reset your password via Email OTP, then contact security@commercia.app.",
      },
      {
        heading: "Enterprise & White-Label Apps",
        body: "For multi-branch POS deployments, custom ERP webhooks, or branded iOS & Android builds, reach out to enterprise@commercia.app.",
      },
    ],
  },
});