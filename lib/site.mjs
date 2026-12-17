export const SITE = {
  "repo": "myglpchat",
  "domain": "myglpchat.com",
  "name": "My GLP Chat",
  "tagline": "Plain-English answers on GLP-1 medications, side effects, cost, and real trial data.",
  "heroTitle": "Real answers on GLP-1 therapy — without the clinic pitch.",
  "heroSub": "Clear, source-linked explainers on semaglutide, tirzepatide, side effects, insurance access, and clinical trials so you can have better conversations with your doctor.",
  "ctaHeading": "Get weekly GLP-1 & peptide updates by email",
  "disclaimer": "This content is for informational purposes only and is not medical advice. Consult a qualified healthcare professional before starting, stopping, or changing any medication.",
  "accent": "#0f766e",
  "accentDark": "#115e59",
  "bg": "#f8faf9",
  "ink": "#0f172a",
  "muted": "#475569",
  "categories": [
    {
      "key": "glp1-basics",
      "label": "GLP-1 Basics"
    },
    {
      "key": "side-effects",
      "label": "Side Effects & Tolerance"
    },
    {
      "key": "access-cost",
      "label": "Access & Cost"
    },
    {
      "key": "research-updates",
      "label": "Research Updates"
    }
  ]
};
export const CATEGORIES = SITE.categories.map((c) => c.key);
export const CATEGORY_LABELS = Object.fromEntries(SITE.categories.map((c) => [c.key, c.label]));
