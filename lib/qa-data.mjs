export const QA_STAGES = [
  { key: "all", label: "All topics" },
  { key: "starting", label: "Starting out" },
  { key: "side-effects", label: "Shot day & side effects" },
  { key: "access-cost", label: "Insurance & cash pay" },
  { key: "dosing", label: "Titration & plateaus" },
  { key: "long-term", label: "Maintenance & stopping" },
];

export const QA_ITEMS = [
  {
    id: "qa-titrate-or-stay",
    question: "My current dose still controls my appetite. Do I have to move up after four weeks?",
    stage: "dosing",
    meds: ["semaglutide", "tirzepatide"],
    category: "glp1-basics",
    shortAnswer:
      "Usually no. The four-week intervals on FDA labels are minimum waiting periods before stepping up, not mandatory deadlines to reach the top dose.",
    detail:
      "Clinical trials pushed participants up on a fixed calendar so researchers could test specific target doses. In everyday practice, many obesity medicine physicians hold patients on a lower maintenance dose—such as 5 mg or 7.5 mg tirzepatide, or 1 mg semaglutide—whenever weight is trending down steadily and side effects are mild. Moving up faster than needed often buys more nausea without much extra benefit. One exception: some insurance plans require you to reach an FDA-labeled maintenance dose (for example, 1.7 mg or 2.4 mg on Wegovy) to keep covering renewals.",
    doctorPrompt:
      "My appetite and weight are still responding on my current dose—can we stay here another month, and does my insurance plan require a higher maintenance dose for renewal?",
    articleSlug: "glp1-titration-why-staying-on-a-lower-dose-can-make-sense",
    sourceLabel: "FDA Prescribing Information (Wegovy / Zepbound)",
  },
  {
    id: "qa-sulfur-burps",
    question: "Why do I get sulfur burps and heavy fullness two days after my shot?",
    stage: "side-effects",
    meds: ["semaglutide", "tirzepatide"],
    category: "side-effects",
    shortAnswer:
      "GLP-1 medications slow stomach emptying, and blood levels peak 24 to 72 hours after injection. High-fat or large meals sit longer in the stomach and ferment.",
    detail:
      "That rotten-egg taste comes from hydrogen sulfide gas produced as food lingers in the upper GI tract. It shows up most often in the first two days after a shot or right after a dose increase. Cutting portion sizes in half on shot day and the two days following, skipping greasy or heavily spiced dinners, and stopping eating three hours before lying down usually calm it down within one to two cycles. If you also have severe upper abdominal pain or cannot keep water down, contact your clinician right away rather than waiting it out.",
    doctorPrompt:
      "I am having sulfur burps and heavy fullness 24–48 hours after injections. Should I adjust meal timing, try an OTC option, or hold my current dose longer?",
    articleSlug: "glp1-nausea-sulfur-burps-fatigue-what-helps",
    sourceLabel: "JAMA / Gastroenterology GLP-1 GI tolerability reviews",
  },
  {
    id: "qa-day-5-hunger",
    question: "Is it normal for hunger to creep back on day 5 or day 6 before my next injection?",
    stage: "dosing",
    meds: ["semaglutide", "tirzepatide"],
    category: "glp1-basics",
    shortAnswer:
      "Yes. Tirzepatide has a half-life of about 5 days and semaglutide about 7 days, so drug levels naturally dip right before your next dose.",
    detail:
      "A mild return of appetite at the end of the week does not automatically mean the medication stopped working. Many people use day 5 and day 6 strategically to eat a higher-protein meal and catch up on fiber and nutrients that felt hard to finish on day 2. Because weekly injections accumulate across four to five weeks before reaching steady state, wait until you have completed at least four doses at your current strength before judging whether the dose is too low.",
    doctorPrompt:
      "My appetite returns noticeably on days 5–6. Is that expected at my current dose, or a sign to discuss stepping up after four full weeks?",
    articleSlug: "glp1-titration-why-staying-on-a-lower-dose-can-make-sense",
    sourceLabel: "FDA Clinical Pharmacology (Semaglutide & Tirzepatide)",
  },
  {
    id: "qa-semaglutide-vs-tirzepatide",
    question: "How much stronger is tirzepatide than semaglutide in actual head-to-head data?",
    stage: "starting",
    meds: ["semaglutide", "tirzepatide"],
    category: "research-updates",
    shortAnswer:
      "In the 72-week SURMOUNT-5 head-to-head trial, participants on tirzepatide lost an average of 20.2% of body weight versus 13.7% on semaglutide.",
    detail:
      "Tirzepatide activates both GIP and GLP-1 receptors, while semaglutide targets GLP-1 alone. That difference translated into about 6.5 percentage points more average weight loss in SURMOUNT-5 (roughly 50 lb vs. 33 lb in the trial population), with broadly similar GI side-effect profiles. Still, average trial numbers hide wide individual variation, and semaglutide currently carries proven cardiovascular event reduction data in non-diabetic adults with heart disease from the SELECT trial—something your prescriber may weigh heavily depending on your health history and insurance formulary.",
    doctorPrompt:
      "Given my medical history and formulary coverage, how do you weigh tirzepatide's higher average weight loss against semaglutide's cardiovascular outcomes data?",
    articleSlug: "semaglutide-vs-tirzepatide-surmount-5-head-to-head",
    sourceLabel: "SURMOUNT-5 (NEJM 2025) & SELECT (NEJM 2023)",
  },
  {
    id: "qa-insurance-denied",
    question: "My insurance denied my prescription even though I meet the BMI criteria. What are my realistic options?",
    stage: "access-cost",
    meds: ["semaglutide", "tirzepatide"],
    category: "access-cost",
    shortAnswer:
      "First ask your insurer whether the denial is a missing Prior Authorization detail or a hard plan exclusion—those require completely different next steps.",
    detail:
      "If your plan covers obesity medications with Prior Authorization (PA), denials often happen because chart notes omitted documented lifestyle attempts, baseline BMI, or comorbid conditions like sleep apnea or hypertension. Your clinic can appeal with complete records. If your employer opted out of weight-loss drug coverage entirely (a plan exclusion), appeals rarely overturn it; your practical paths become checking whether an FDA-approved non-weight indication applies (such as cardiovascular risk or moderate-to-severe obstructive sleep apnea) or comparing manufacturer cash-pay vial programs like LillyDirect or NovoCare.",
    doctorPrompt:
      "Can we check whether my denial was a Prior Authorization documentation gap or a plan exclusion, and whether I qualify under a covered secondary indication?",
    articleSlug: "paying-for-wegovy-zepbound-cash-pay-prior-auth-guide",
    sourceLabel: "KFF Employer Health Benefits Survey & Manufacturer Cash-Pay Terms",
  },
  {
    id: "qa-muscle-loss",
    question: "Will a GLP-1 wreck my muscle mass, or is that overstated?",
    stage: "side-effects",
    meds: ["semaglutide", "tirzepatide"],
    category: "side-effects",
    shortAnswer:
      "Roughly 25% to 40% of weight lost on rapid calorie restriction—with or without a GLP-1—can come from lean mass unless you actively protect it with protein and resistance training.",
    detail:
      "DEXA sub-studies from STEP 1 and SURMOUNT-1 showed that most weight lost was fat mass, and the ratio of lean-to-fat loss looked similar to other large weight-loss interventions. Where people get into trouble is accidental severe undereating: eating 800 calories of crackers because protein feels unappealing. Hitting a realistic daily protein floor (often 1.2–1.6 g per kg of goal or reference body weight, confirmed with your clinician if you have kidney disease) and lifting weights two to three days a week preserves strength and resting metabolism.",
    doctorPrompt:
      "What daily protein range and strength-training cadence makes sense for me while losing weight on this medication?",
    articleSlug: "muscle-loss-protein-resistance-training-on-glp1s",
    sourceLabel: "STEP 1 & SURMOUNT-1 DXA Body Composition Sub-studies",
  },
  {
    id: "qa-fatigue",
    question: "Why am I wiped out the day after my injection?",
    stage: "side-effects",
    meds: ["semaglutide", "tirzepatide"],
    category: "side-effects",
    shortAnswer:
      "Post-shot fatigue is usually driven by a sudden drop in calories, fluid, and electrolytes rather than a direct sedative effect of the drug.",
    detail:
      "GLP-1s dampen thirst cues right alongside hunger cues. When intake drops sharply in the 24 hours after an injection, mild dehydration, low sodium, and dipping blood sugar add up to heavy afternoon fatigue and headaches. Front-loading water with electrolytes on shot day, eating a small protein-and-carb snack even when appetite is quiet, and timing your injection for Friday evening if weekends are calmer make a noticeable difference for many people.",
    doctorPrompt:
      "I get consistent fatigue 24 hours after injections. Should we check baseline labs (iron, B12, thyroid, metabolic panel) or adjust my injection timing?",
    articleSlug: "glp1-nausea-sulfur-burps-fatigue-what-helps",
    sourceLabel: "Clinical nutrition guidance for GLP-1 therapy (Obesity, 2024)",
  },
  {
    id: "qa-stopping-regain",
    question: "Do you have to stay on a GLP-1 forever, or can people taper off and keep the weight off?",
    stage: "long-term",
    meds: ["semaglutide", "tirzepatide"],
    category: "research-updates",
    shortAnswer:
      "In clinical trials where people stopped abruptly, participants regained roughly half to two-thirds of the lost weight within a year—but real-world maintenance strategies are evolving.",
    detail:
      "Both STEP 1 Extension and SURMOUNT-4 showed rapid appetite return and partial weight regain when the medication was replaced with placebo, underscoring that obesity behaves like a chronic biological state rather than a short-term reset. That does not mean everyone stays at the maximum weekly dose indefinitely. Clinicians are increasingly testing lower maintenance doses, extended dosing intervals (such as every 10–14 days), or stepping down to older oral weight-maintenance medications once weight stabilizes, though long-term trial data on spacing shots is still limited.",
    doctorPrompt:
      "Once I reach a stable weight range, what maintenance options do you support—staying on a lower dose, spacing injections, or transitioning off gradually?",
    articleSlug: "stopping-glp1-weight-regain-maintenance-dosing-evidence",
    sourceLabel: "STEP 1 Extension (2022) & SURMOUNT-4 (JAMA 2023)",
  },
  {
    id: "qa-shot-site",
    question: "Does injecting in the stomach vs. thigh vs. back of the arm actually change side effects?",
    stage: "starting",
    meds: ["semaglutide", "tirzepatide"],
    category: "glp1-basics",
    shortAnswer:
      "Pharmacokinetic studies show all three approved sites deliver clinically equivalent exposure, with small differences in peak absorption speed.",
    detail:
      "A small Eli Lilly bioavailability study found slightly lower peak blood concentrations and fewer reported GI events when tirzepatide was injected in the thigh compared with the abdomen, though overall drug exposure met bioequivalence standards. Rotating sites each week mainly prevents skin irritation and lipohypertrophy (lumps under the skin). If stomach shots feel rough, switching to the front/outer thigh for a couple of weeks is a reasonable, label-approved experiment to mention to your prescriber.",
    doctorPrompt:
      "Is it fine if I switch my weekly injection site from abdomen to thigh to see if nausea feels milder?",
    articleSlug: "glp1-nausea-sulfur-burps-fatigue-what-helps",
    sourceLabel: "Tirzepatide Injection Site Bioavailability Study (NCT04050670)",
  },
  {
    id: "qa-plateau",
    question: "My scale has not moved in three weeks. Is this a true plateau?",
    stage: "dosing",
    meds: ["semaglutide", "tirzepatide"],
    category: "glp1-basics",
    shortAnswer:
      "Two to three flat weeks is usually normal water-weight noise. Most clinicians look for four or more flat weeks—plus a waist check—before changing a dose.",
    detail:
      "Constipation, menstrual cycles, salty meals, sore muscles from new workouts, and shifting glycogen stores easily mask 2 to 4 pounds of fat loss for weeks at a time. Before asking for a dose increase, check three basics: whether bowel movements slowed down, whether liquid calories or small snacks crept back in on days 5–6, and whether measurements or clothes fit differently. If weight and waist stay flat past four weeks and side effects are well controlled, that is the right moment to review titration with your prescriber.",
    doctorPrompt:
      "My weight has been flat for over four weeks while tracking protein and hydration. Should we consider the next dose step or review other factors?",
    articleSlug: "glp1-titration-why-staying-on-a-lower-dose-can-make-sense",
    sourceLabel: "Obesity Medicine Association Clinical Practice Statements",
  },
  {
    id: "qa-vials-vs-pens",
    question: "What is the real difference between LillyDirect single-dose vials and auto-injector pens?",
    stage: "access-cost",
    meds: ["tirzepatide"],
    category: "access-cost",
    shortAnswer:
      "Same active tirzepatide from the manufacturer, dramatically lower cash price—you just draw up the dose with a standard insulin syringe instead of clicking a pen.",
    detail:
      "Manufacturer cash-pay vials strip out the plastic auto-injector hardware and PBM rebate spread, bringing self-pay pricing far below the ~$1,000+ retail pen list price. They are single-use vials (no preservatives—discard leftover liquid) and cannot be billed to commercial insurance or Medicare, nor do they count toward insurance deductibles. For people with plan exclusions or Medicare without covered obesity benefits, vials are often the lowest-cost FDA-approved direct option.",
    doctorPrompt:
      "If my insurance excludes Zepbound pens, can you send a prescription directly to LillyDirect Self Pay Pharmacy Solutions for single-dose vials?",
    articleSlug: "paying-for-wegovy-zepbound-cash-pay-prior-auth-guide",
    sourceLabel: "LillyDirect Self Pay Pharmacy Program Terms",
  },
  {
    id: "qa-hair-shedding",
    question: "Why am I noticing more hair in the shower brush three months in?",
    stage: "side-effects",
    meds: ["semaglutide", "tirzepatide"],
    category: "side-effects",
    shortAnswer:
      "Most hair shedding on GLP-1s is telogen effluvium—a temporary stress shed triggered by rapid weight loss and calorie deficits, typically starting 2 to 4 months in.",
    detail:
      "Telogen effluvium pushes hair follicles into a resting phase after a physiologic stressor like losing 15+ pounds quickly, illness, or low protein/iron intake. It shows up in trials at roughly 3%–5% incidence (more common in women and in those losing weight fastest). Slowing the pace of weight loss to roughly 0.5%–1% of body weight per week, hitting consistent protein targets, and having your doctor check ferritin, vitamin D, zinc, and thyroid labs usually address the underlying drivers. Regrowth typically follows once weight stabilizes.",
    doctorPrompt:
      "I am noticing increased hair shedding since starting my GLP-1. Can we check ferritin, B12, vitamin D, and thyroid levels, and review whether my pace of weight loss is too fast?",
    articleSlug: "muscle-loss-protein-resistance-training-on-glp1s",
    sourceLabel: "FDA Labeling (Zepbound / Wegovy) & Dermatology Telogen Effluvium Reviews",
  },
];

export const MEDICATIONS = [
  {
    id: "zepbound",
    name: "Zepbound",
    generic: "tirzepatide",
    maker: "Eli Lilly",
    mechanism: "Dual GIP + GLP-1 receptor agonist",
    route: "Weekly subcutaneous injection (pen or single-dose vial)",
    fdaIndications: "Chronic weight management; moderate-to-severe obstructive sleep apnea with obesity",
    trialName: "SURMOUNT-1 (72 wks, 15 mg)",
    trialLossPct: 20.9,
    headToHeadNote: "20.2% avg loss in SURMOUNT-5 head-to-head vs. Wegovy",
    halfLifeDays: 5,
    peakWindow: "8–72 hours post-shot",
    steps: ["2.5 mg", "5 mg", "7.5 mg", "10 mg", "12.5 mg", "15 mg"],
    costs: {
      covered: {
        range: "$25–$150 / mo",
        note: "With commercial insurance coverage + manufacturer savings card (subject to annual caps and plan copay structure).",
      },
      deniedCommercial: {
        range: "$349–$499 / mo",
        note: "Via LillyDirect self-pay single-dose vials (2.5 mg starting tier lowest; higher doses higher; cash-pay does not apply to deductible).",
      },
      uninsuredMedicare: {
        range: "$349–$499 / mo",
        note: "Self-pay vials via LillyDirect (manufacturer savings cards exclude Medicare/Medicaid, but cash-pay vial programs do not use federal insurance billing).",
      },
      listPrice: "~$1,060–$1,086 / mo (auto-injector pen retail list)",
    },
  },
  {
    id: "wegovy",
    name: "Wegovy",
    generic: "semaglutide",
    maker: "Novo Nordisk",
    mechanism: "GLP-1 receptor agonist",
    route: "Weekly subcutaneous injection (auto-injector pen)",
    fdaIndications: "Chronic weight management; cardiovascular risk reduction in adults with established CVD + obesity/overweight",
    trialName: "STEP 1 (68 wks, 2.4 mg)",
    trialLossPct: 14.9,
    headToHeadNote: "13.7% avg loss in SURMOUNT-5; 20% MACE reduction in SELECT trial",
    halfLifeDays: 7,
    peakWindow: "24–72 hours post-shot",
    steps: ["0.25 mg", "0.5 mg", "1.0 mg", "1.7 mg", "2.4 mg"],
    costs: {
      covered: {
        range: "$0–$150 / mo",
        note: "With commercial insurance coverage + Wegovy savings offer (depends on plan deductible and copay tier).",
      },
      deniedCommercial: {
        range: "$499 / mo",
        note: "Via NovoCare Pharmacy direct cash-pay program for uninsured or commercially insured patients whose plans exclude Wegovy.",
      },
      uninsuredMedicare: {
        range: "$499 / mo",
        note: "NovoCare direct cash-pay option; Medicare Part D may cover Wegovy specifically for the established cardiovascular disease indication.",
      },
      listPrice: "~$1,349 / mo (retail list before rebates or cash-pay program)",
    },
  },
  {
    id: "mounjaro",
    name: "Mounjaro",
    generic: "tirzepatide",
    maker: "Eli Lilly",
    mechanism: "Dual GIP + GLP-1 receptor agonist",
    route: "Weekly subcutaneous injection (auto-injector pen)",
    fdaIndications: "Type 2 diabetes mellitus (glycemic control)",
    trialName: "SURPASS-2 (40 wks, 15 mg, T2D)",
    trialLossPct: 13.1,
    headToHeadNote: "Weight loss in T2D trials is typically lower than in non-diabetic obesity trials",
    halfLifeDays: 5,
    peakWindow: "8–72 hours post-shot",
    steps: ["2.5 mg", "5 mg", "7.5 mg", "10 mg", "12.5 mg", "15 mg"],
    costs: {
      covered: {
        range: "$25–$100 / mo",
        note: "Broadly covered on commercial and Medicare Part D formularies for confirmed Type 2 diabetes (often with PA/step therapy).",
      },
      deniedCommercial: {
        range: "$550–$1,069 / mo",
        note: "Without a Type 2 diabetes diagnosis, plans typically deny off-label coverage; clinicians usually prescribe Zepbound for weight management instead.",
      },
      uninsuredMedicare: {
        range: "$25–$2,000/yr cap (Part D T2D)",
        note: "For confirmed Type 2 diabetes on Medicare Part D, annual Part D out-of-pocket cap limits total covered drug spending.",
      },
      listPrice: "~$1,069 / mo (retail list)",
    },
  },
  {
    id: "ozempic",
    name: "Ozempic",
    generic: "semaglutide",
    maker: "Novo Nordisk",
    mechanism: "GLP-1 receptor agonist",
    route: "Weekly subcutaneous injection (multi-dose pen)",
    fdaIndications: "Type 2 diabetes; cardiovascular & chronic kidney disease risk reduction in adults with T2D",
    trialName: "SUSTAIN FORTE (40 wks, 2.0 mg, T2D)",
    trialLossPct: 7.0,
    headToHeadNote: "Max labeled dose is 2.0 mg (vs. 2.4 mg on Wegovy); strong cardio-renal outcomes in T2D",
    halfLifeDays: 7,
    peakWindow: "24–72 hours post-shot",
    steps: ["0.25 mg", "0.5 mg", "1.0 mg", "2.0 mg"],
    costs: {
      covered: {
        range: "$25–$100 / mo",
        note: "Widely covered on commercial and Medicare Part D plans for Type 2 diabetes; savings card applies to commercial plans.",
      },
      deniedCommercial: {
        range: "$499–$969 / mo",
        note: "Plans increasingly enforce Type 2 diabetes PA edits; cash-pay patients without T2D usually compare NovoCare Wegovy instead.",
      },
      uninsuredMedicare: {
        range: "$25–$2,000/yr cap (Part D T2D)",
        note: "Covered under Medicare Part D for Type 2 diabetes subject to formulary tier and federal annual out-of-pocket maximum.",
      },
      listPrice: "~$969 / mo (retail list)",
    },
  },
];

export const TITRATION_MODELS = {
  semaglutide: {
    label: "Semaglutide (Wegovy / Ozempic)",
    halfLife: "~7 days",
    peakWindow: "Day 1 to Day 3 (24–72 hrs)",
    steadyState: "4 to 5 weeks at the same dose",
    // Relative plasma curve (0-100 scale) across Days 0-6 at steady state
    curve: [62, 92, 100, 94, 84, 74, 65],
    days: [
      {
        day: 0,
        title: "Shot Day",
        level: "Rising",
        expect: "Injection absorbs slowly into subcutaneous tissue over the first 12–24 hours. Most people feel normal until evening or the next morning.",
        habit: "Eat a normal, lower-fat protein dinner and drink 16–24 oz of water with electrolytes before bed.",
      },
      {
        day: 1,
        title: "Day 1 · Climbing",
        level: "High",
        expect: "Appetite suppression kicks in noticeably. Early satiety, mild nausea, or post-shot fatigue often start here.",
        habit: "Switch to smaller plates and stop at the first comfortable fullness signal—overshooting by four bites is what triggers nausea.",
      },
      {
        day: 2,
        title: "Day 2 · Peak Window",
        level: "Peak",
        expect: "Typical peak blood concentration. If sulfur burps, heartburn, or food aversions show up during a cycle, this is the most common day.",
        habit: "Prioritize easy-to-digest protein (Greek yogurt, eggs, broth, lean poultry, protein shake) and avoid fried or heavy late dinners.",
      },
      {
        day: 3,
        title: "Day 3 · Plateau",
        level: "High",
        expect: "Strong appetite quiet continues while acute nausea usually begins easing.",
        habit: "Check hydration and fiber intake—constipation often builds quietly by day 3 if water intake dropped on days 1–2.",
      },
      {
        day: 4,
        title: "Day 4 · Settling",
        level: "Moderate-High",
        expect: "Most people describe Day 4 as their smoothest day: steady hunger control with better energy for strength training.",
        habit: "Great window for a resistance workout and a solid whole-food dinner.",
      },
      {
        day: 5,
        title: "Day 5 · Gentle Dip",
        level: "Moderate",
        expect: "Drug levels slowly taper. Normal meal hunger may begin returning.",
        habit: "Use improved appetite constructively to hit protein and micronutrient targets rather than worrying the dose failed.",
      },
      {
        day: 6,
        title: "Day 6 · Trough",
        level: "Lowest",
        expect: "Lowest level of the week before tomorrow's shot (still roughly half of peak at steady state).",
        habit: "Plan tomorrow's shot site rotation and prep simple foods for Days 1–2.",
      },
    ],
  },
  tirzepatide: {
    label: "Tirzepatide (Zepbound / Mounjaro)",
    halfLife: "~5 days",
    peakWindow: "8 to 72 hours (often sharpest Day 1–2)",
    steadyState: "About 4 weeks at the same dose",
    curve: [48, 96, 100, 86, 72, 58, 49],
    days: [
      {
        day: 0,
        title: "Shot Day",
        level: "Rising",
        expect: "Tirzepatide reaches noticeable plasma levels faster than semaglutide for some people—sometimes within 8–12 hours.",
        habit: "Avoid a heavy 'last supper' meal right before injecting; keep dinner light, salty enough for hydration, and protein-forward.",
      },
      {
        day: 1,
        title: "Day 1 · Sharp Rise",
        level: "Near Peak",
        expect: "Strong appetite quiet and food-noise reduction arrive quickly. Fatigue or mild chills/body aches show up here for some new starters.",
        habit: "Sip water steadily all day; set a reminder to eat small protein portions even if zero hunger shows up.",
      },
      {
        day: 2,
        title: "Day 2 · Peak Window",
        level: "Peak",
        expect: "Peak concentration window. GI side effects (fullness, reflux, burps) are most likely after a recent dose increase.",
        habit: "Stick to simple, low-grease meals and stay upright for 2–3 hours after eating.",
      },
      {
        day: 3,
        title: "Day 3 · High Steady",
        level: "High",
        expect: "Appetite remains quiet; initial shot-day fatigue usually lifts.",
        habit: "Track bowel regularity and include gentle soluble fiber (chia, oats, kiwi, psyllium) with plenty of fluids.",
      },
      {
        day: 4,
        title: "Day 4 · Mid-Week Ease",
        level: "Moderate",
        expect: "Because tirzepatide's half-life is ~5 days, you start feeling a slightly earlier taper than on semaglutide.",
        habit: "Good day for heavier strength training and larger balanced meals.",
      },
      {
        day: 5,
        title: "Day 5 · Noticeable Taper",
        level: "Tapering",
        expect: "Plasma level drops near half of peak. Hunger returning on Day 5 is classic tirzepatide pharmacokinetics—not failure.",
        habit: "Lean on high-protein, high-volume meals (lean meat, vegetables, potatoes, beans) so normal hunger stays easy to manage.",
      },
      {
        day: 6,
        title: "Day 6 · Trough",
        level: "Lowest",
        expect: "Appetite is usually closest to baseline ahead of the next weekly dose.",
        habit: "Review your weekly trends (energy, bowel habits, average weight) rather than one day's appetite before deciding anything about dosing.",
      },
    ],
  },
};

export const RED_FLAGS = [
  "Severe, persistent upper abdominal pain (especially radiating to your back), with or without vomiting — evaluate promptly for pancreatitis or gallbladder disease.",
  "Inability to keep fluids down for more than 24 hours, dark urine, or dizziness on standing — dehydration on GLP-1s can stress the kidneys.",
  "Swelling of the face, lips, tongue, or throat, or trouble breathing — seek emergency care immediately.",
  "Sudden vision changes (particularly if you have Type 2 diabetes and diabetic retinopathy) or a new lump/hoarseness in the neck.",
];

export const GLOSSARY = [
  {
    term: "Prior Authorization (PA)",
    definition:
      "An insurer's review requiring your prescriber to submit BMI history, comorbid conditions, and documented lifestyle or prior medication steps before the plan agrees to pay.",
  },
  {
    term: "Plan Exclusion",
    definition:
      "A benefit design choice where an employer or insurer excludes the entire anti-obesity medication class. Unlike a PA denial, documentation alone rarely overturns an exclusion.",
  },
  {
    term: "Titration",
    definition:
      "Stepping a medication dose up gradually (usually every 4 weeks or longer) so the gut and brain adapt with fewer GI side effects.",
  },
  {
    term: "Steady State",
    definition:
      "The point—about 4 to 5 half-lives (roughly 4–5 weeks for weekly GLP-1s)—where each new injection replaces the amount cleared since the last shot and weekly blood levels stop climbing.",
  },
  {
    term: "Delayed Gastric Emptying",
    definition:
      "Slower movement of food out of the stomach. It drives early fullness on GLP-1s and explains why large or greasy meals trigger reflux and nausea.",
  },
  {
    term: "Food Noise",
    definition:
      "Patient-coined term (now studied in obesity medicine) for persistent, intrusive thoughts about what and when to eat next—often dramatically quieted by GLP-1 therapy.",
  },
];

export const COVERAGE_PATHS = {
  "commercial:weight": {
    headline: "Check Prior Authorization vs. Plan Exclusion first",
    range: "$0–$150 / mo (if covered) or $349–$499 / mo (cash-pay vials)",
    summary:
      "Commercial plans split sharply: roughly half of large employers cover GLP-1s for obesity with Prior Authorization, while the rest enforce a hard plan exclusion.",
    steps: [
      "Call the pharmacy benefits number on your card and ask whether Wegovy or Zepbound is a covered benefit with PA or a plan exclusion.",
      "If covered with PA, ask for the exact clinical criteria (starting BMI threshold, required lifestyle program length, and preferred drug tier).",
      "If excluded, skip lengthy PA appeals and compare manufacturer direct self-pay vials (LillyDirect) or NovoCare cash pay instead of retail pen list prices.",
    ],
    script:
      "Hi, I'm calling to check my pharmacy formulary for Wegovy and Zepbound. Are anti-obesity medications a covered benefit with Prior Authorization on my specific plan, or are they a hard plan exclusion? If covered, which agent is preferred and what exact PA criteria are required?",
  },
  "commercial:t2d": {
    headline: "Broadest coverage via Mounjaro or Ozempic",
    range: "$25–$100 / mo with commercial coverage + manufacturer savings card",
    summary:
      "Confirmed Type 2 diabetes carries the highest commercial formulary approval rate, usually requiring documented A1C history and sometimes prior metformin use.",
    steps: [
      "Verify whether Mounjaro or Ozempic sits on your preferred brand tier to avoid higher coinsurance.",
      "Confirm whether your plan requires step therapy (such as prior metformin trial) so your clinic includes that history on the initial PA.",
      "Apply the manufacturer commercial savings card at the pharmacy counter once insurance approves.",
    ],
    script:
      "Hi, I have a Type 2 diabetes diagnosis and want to confirm formulary tier and Prior Authorization criteria for Mounjaro and Ozempic—specifically whether step therapy is required and which one is preferred on my plan.",
  },
  "commercial:secondary": {
    headline: "Pursue FDA-approved cardiovascular or sleep-apnea indication",
    range: "$0–$150 / mo (if approved under medical-necessity indication)",
    summary:
      "Even plans that exclude 'weight loss drugs' frequently cover Wegovy for established cardiovascular disease or Zepbound for moderate-to-severe obstructive sleep apnea.",
    steps: [
      "Ask your PBM specifically about coverage under the FDA cardiovascular indication (Wegovy) or moderate-to-severe OSA indication (Zepbound)—not general weight loss.",
      "Gather objective documentation ahead of time: cardiology notes/imaging for CVD, or a formal sleep study (polysomnography/home sleep test) showing AHI ≥15 for OSA.",
      "Have your prescriber submit the PA using the primary medical-necessity diagnosis code.",
    ],
    script:
      "Hi, even if general weight-loss medications are excluded on my plan, does my formulary cover Wegovy for established cardiovascular disease risk reduction or Zepbound for moderate-to-severe obstructive sleep apnea with a documented sleep study?",
  },
  "medicare:weight": {
    headline: "Check secondary FDA indications, otherwise manufacturer self-pay vials",
    range: "$349–$499 / mo via manufacturer self-pay (cash, outside Part D)",
    summary:
      "Traditional Medicare Part D has historically excluded drugs prescribed solely for weight loss, and federal anti-kickback rules bar commercial copay savings cards.",
    steps: [
      "Review with your doctor whether you qualify under an FDA-approved Part D-eligible indication (Type 2 diabetes, established cardiovascular disease, or moderate-to-severe sleep apnea).",
      "If none apply, do not use retail pharmacy cash pricing (~$1,060–$1,350/mo); compare manufacturer cash-pay vial programs (LillyDirect) or NovoCare direct self-pay, which do not bill federal insurance.",
      "Ask your prescriber about lower-cost generic oral weight-management alternatives if $349–$499/mo is outside budget.",
    ],
    script:
      "Hi, I'm checking my Medicare Part D formulary. While I know weight-loss-only prescriptions may be excluded, what non-weight-loss FDA indications are covered on my plan for Wegovy, Zepbound, Ozempic, or Mounjaro?",
  },
  "medicare:t2d": {
    headline: "Medicare Part D coverage with federal annual out-of-pocket cap",
    range: "Capped annually under Medicare Part D out-of-pocket maximum",
    summary:
      "Ozempic and Mounjaro are widely listed on Medicare Part D formularies for confirmed Type 2 diabetes, protected by the federal Part D annual spending cap and optional Medicare Prescription Payment Plan smoothing.",
    steps: [
      "Confirm which GLP-1 (Ozempic or Mounjaro) is on your Part D plan's preferred tier during the current plan year.",
      "Ask your plan about enrolling in the Medicare Prescription Payment Plan if you want to spread high January deductible costs into predictable monthly payments.",
      "Make sure your clinician submits documented Type 2 diabetes labs (A1C) with the PA.",
    ],
    script:
      "Hi, I have Type 2 diabetes on Medicare Part D. Is Ozempic or Mounjaro on my preferred formulary tier, what PA documentation is needed, and how can I enroll in the monthly Medicare Prescription Payment Plan?",
  },
  "medicare:secondary": {
    headline: "Medicare Part D pathway via established CVD or OSA",
    range: "Part D tier copay, protected by federal annual out-of-pocket cap",
    summary:
      "CMS guidance allows Part D plans to cover Wegovy for established cardiovascular disease and has expanded pathways for other non-weight FDA indications like moderate-to-severe OSA.",
    steps: [
      "Check your specific Part D plan's formulary exception / PA form for Wegovy (established CVD) or Zepbound (moderate-to-severe OSA).",
      "Provide your prescriber with your cardiology records or formal sleep study report before the PA is submitted.",
      "If denied initially, Part D plans have a formal redetermination/appeal process when FDA-labeled criteria are met.",
    ],
    script:
      "Hi, I'm calling about Medicare Part D coverage for an FDA-approved non-weight-loss indication—specifically Wegovy for established cardiovascular disease or Zepbound for moderate-to-severe obstructive sleep apnea. What PA criteria does my plan require?",
  },
  "uninsured:weight": {
    headline: "Skip retail pens—use manufacturer direct self-pay programs",
    range: "$349–$499 / mo via LillyDirect vials or NovoCare direct",
    summary:
      "Paying cash at a retail chain pharmacy for auto-injector pens costs over $1,000/mo. Manufacturer direct cash-pay channels cut that by more than half with FDA-approved medication.",
    steps: [
      "Ask your prescriber to send a prescription directly to LillyDirect Self Pay Pharmacy Solutions (Zepbound single-dose vials) or NovoCare Pharmacy (Wegovy direct).",
      "Compare starting-tier vs. maintenance-tier pricing before choosing a molecule—holding at an effective lower dose (like 5 mg tirzepatide) can keep ongoing costs steadier.",
      "Verify refill cadence rules so you do not inadvertently lose promotional cash-pay tier pricing.",
    ],
    script:
      "For my prescriber: I am paying cash without insurance coverage. Could you send my prescription directly to LillyDirect Self Pay Pharmacy Solutions for single-dose vials, or NovoCare Pharmacy for direct-pay Wegovy, rather than a retail chain?",
  },
  "uninsured:t2d": {
    headline: "Check Patient Assistance Programs (PAP) + direct cash-pay options",
    range: "$0 (if PAP income-eligible) or $349–$499 / mo cash-pay alternatives",
    summary:
      "Uninsured patients with Type 2 diabetes may qualify for free medication through manufacturer Patient Assistance Programs based on household income, or lower-cost direct programs.",
    steps: [
      "Check income eligibility for NovoCare's Patient Assistance Program (PAP) for Ozempic before paying out of pocket.",
      "Ask your clinician about federally qualified health centers (FQHCs) and 340B pharmacy pricing in your area, which can substantially discount diabetes medications.",
      "Compare ACA marketplace plan options during open enrollment if ongoing brand therapy is needed.",
    ],
    script:
      "For my clinic: I'm uninsured with Type 2 diabetes. Can your care coordinator help check whether I qualify for the NovoCare Patient Assistance Program or a local 340B clinic pharmacy?",
  },
  "uninsured:secondary": {
    headline: "Direct manufacturer self-pay or income-based assistance",
    range: "$349–$499 / mo direct cash pay (or check PAP / ACA enrollment)",
    summary:
      "Without insurance, secondary indications do not trigger insurer reimbursement, so manufacturer direct-pay vials or ACA coverage comparison during open enrollment are your clearest levers.",
    steps: [
      "Ask your clinician to route prescriptions through LillyDirect Self Pay (Zepbound vials) or NovoCare Direct (Wegovy) to avoid $1,000+ retail pricing.",
      "Keep copies of your sleep study or cardiology records ready in case you enroll in an ACA or employer plan later—those records unlock immediate PA eligibility.",
      "Discuss whether staying at a steady lower maintenance dose fits both your clinical goals and monthly budget.",
    ],
    script:
      "For my prescriber: Since I am paying out of pocket right now, can we use LillyDirect vials or NovoCare direct pay, and keep my cardiology/sleep study documentation on file in case I add coverage later?",
  },
};

