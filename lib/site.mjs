export const SITE = {
  repo: "myglpchat",
  domain: "myglpchat.com",
  name: "My GLP Chat",
  editionLabel: "Independent Patient Desk",
  tagline: "Evidence-backed reporting and practical tools for people navigating GLP-1 therapy.",
  heroTitle: "Straight answers for the week between shots.",
  heroSub:
    "Clinical trial breakdowns, side-effect timelines, insurance vs. cash-pay math, and a private Doctor Visit Prep builder—written for patients, not clinics.",
  ctaHeading: "Weekly GLP-1 briefing: pricing shifts, FDA updates, and new trial data",
  ctaSub: "One plain-English email a week. No sponsored supplements or clinic pitches.",
  disclaimer:
    "My GLP Chat is an independent informational publication and does not provide medical advice, diagnosis, or treatment. Always consult a qualified prescriber before starting, stopping, or changing any medication.",
  accent: "#1646A0",
  accentDark: "#0F347A",
  warmAccent: "#A93218",
  bg: "#FFFFFF",
  ink: "#111315",
  muted: "#525866",
  categories: [
    {
      key: "glp1-basics",
      label: "GLP-1 Basics",
      shortLabel: "Basics",
      art: "/assets/art/lead-surmount.jpg",
      description:
        "How semaglutide and tirzepatide work, steady-state titration, dose holds, and what to expect in your first three months.",
    },
    {
      key: "side-effects",
      label: "Side Effects & Tolerance",
      shortLabel: "Side Effects",
      art: "/assets/art/art-side-effects.jpg",
      description:
        "Nausea windows, sulfur burps, shot-day fatigue, lean mass protection, and separating expected symptoms from red flags.",
    },
    {
      key: "access-cost",
      label: "Access & Cost",
      shortLabel: "Access & Cost",
      art: "/assets/art/art-access-cost.jpg",
      description:
        "Prior authorizations, plan exclusions, manufacturer cash-pay vials, savings cards, and comparing real out-of-pocket costs.",
    },
    {
      key: "research-updates",
      label: "Research Updates",
      shortLabel: "Research",
      art: "/assets/art/art-maintenance.jpg",
      description:
        "What STEP, SURMOUNT, SELECT, and head-to-head trials actually found, stripped of press-release spin.",
    },
  ],
};

export const CATEGORIES = SITE.categories.map((c) => c.key);
export const CATEGORY_LABELS = Object.fromEntries(SITE.categories.map((c) => [c.key, c.label]));
export const CATEGORY_MAP = Object.fromEntries(SITE.categories.map((c) => [c.key, c]));
