export const SITE = {
  repo: "myglpchat",
  domain: "myglpchat.com",
  name: "My GLP Chat",
  editionLabel: "Independent Patient Desk",
  tagline: "Straight answers on GLP-1 dosing, side effects, real costs, and trial data.",
  heroTitle: "Straight talk on GLP-1 medications, built for the week between shots.",
  heroSub:
    "Plain-English reporting on semaglutide and tirzepatide, side-effect timelines, cash-pay vs. insurance math, and the clinical trials behind the headlines—plus tools to prep for your next doctor visit.",
  ctaHeading: "One short briefing a week on GLP-1 news, pricing changes, and new trial data",
  ctaSub: "No clinic pitches or sponsored supplements. Unsubscribe in one click.",
  disclaimer:
    "My GLP Chat is an independent informational publication and does not provide medical advice, diagnosis, or treatment. Always talk with a qualified prescriber before starting, stopping, or changing any medication.",
  accent: "#1B4D3E",
  accentDark: "#143A2F",
  warmAccent: "#C2522D",
  bg: "#FAF7F2",
  ink: "#191715",
  muted: "#5A534A",
  categories: [
    {
      key: "glp1-basics",
      label: "GLP-1 Basics",
      shortLabel: "Basics",
      description:
        "How semaglutide and tirzepatide work, titration schedules, dose holds, and what to expect in your first three months.",
    },
    {
      key: "side-effects",
      label: "Side Effects & Tolerance",
      shortLabel: "Side Effects",
      description:
        "Nausea windows, sulfur burps, fatigue, muscle preservation, and the difference between expected adjustment symptoms and red flags.",
    },
    {
      key: "access-cost",
      label: "Access & Cost",
      shortLabel: "Access & Cost",
      description:
        "Prior authorizations, manufacturer cash-pay vials, savings cards, formulary exclusions, and how to compare real monthly out-of-pocket costs.",
    },
    {
      key: "research-updates",
      label: "Research Updates",
      shortLabel: "Research",
      description:
        "What STEP, SURMOUNT, SELECT, and emerging head-to-head trials actually found, minus the press-release hype.",
    },
  ],
};

export const CATEGORIES = SITE.categories.map((c) => c.key);
export const CATEGORY_LABELS = Object.fromEntries(SITE.categories.map((c) => [c.key, c.label]));
export const CATEGORY_MAP = Object.fromEntries(SITE.categories.map((c) => [c.key, c]));
