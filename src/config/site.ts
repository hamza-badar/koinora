export const siteConfig = {
  name: "Koinora",
  tagline: "Every agreement. Every payment. In sync.",
  description:
    "Track every loan, repayment, and financial agreement in one transparent place. Stay connected and keep both sides in sync.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  ogImage: "/images/og.png",
} as const;
