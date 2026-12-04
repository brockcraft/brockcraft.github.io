export const COURSE = "hcde536";
export const TERM = "au26";
export const COLLECTION = "final-project";
export const COURSE_LABEL = "HCDE 536";
export const TERM_LABEL = "Autumn 2026";
export const SUBMIT_PATH = "/hcde536/submit/";
export const SHOWCASE_PATH = "/hcde536/";

export const LIMITS = {
  title: 120,
  summaryWords: 20,
  descriptionMin: 100,
  descriptionMax: 150,
  setting: 300,
  alt: 400,
  credit: 200,
  notes: 2000,
};

// ─── Per-collection settings for the shared submit form ─────────────────────

export interface ShowcaseConfig {
  course: string;
  term: string;
  collection: string;
  courseLabel: string;
  kicker: string;
  heading: string;
  intro: string;
  submitPath: string;
  showcasePath: string;
  limits: typeof LIMITS;
  /** Fields shown on the form. Hidden fields keep their saved values. */
  fields: { displayName: boolean; summary: boolean; setting: boolean; preview: boolean };
  requirePhoto: boolean;
  /** Link a signed-in student to an entry loaded for them earlier (by email). */
  claim: boolean;
  /** Let students add an entry when they have none. */
  allowCreate: boolean;
}

export const HCDE536: ShowcaseConfig = {
  course: COURSE,
  term: TERM,
  collection: COLLECTION,
  courseLabel: COURSE_LABEL,
  kicker: `${COURSE_LABEL} final project showcase`,
  heading: "Add your project to the showcase",
  intro: "Share a photo and a short description of your final project.",
  submitPath: SUBMIT_PATH,
  showcasePath: SHOWCASE_PATH,
  limits: LIMITS,
  fields: { displayName: true, summary: true, setting: true, preview: true },
  requirePhoto: true,
  claim: false,
  allowCreate: true,
};

export const HCDE530: ShowcaseConfig = {
  course: "hcde530",
  term: "sp26",
  collection: "mp2",
  courseLabel: "HCDE 530",
  kicker: "HCDE 530 Mini Project 2 collection",
  heading: "Edit your project",
  intro: "Update the title, description, photo, or link for your Mini Project 2.",
  submitPath: "/hcde530/edit/",
  showcasePath: "/hcde530/",
  limits: { ...LIMITS, descriptionMin: 20, descriptionMax: 150 },
  fields: { displayName: false, summary: false, setting: false, preview: false },
  requirePhoto: false,
  claim: true,
  allowCreate: false,
};
