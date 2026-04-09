export const examCatalog = [
  {
    slug: "milliy-sertifikat",
    name: "Milliy Sertifikat",
    subtitle: "National language excellence prep",
    description: "Practice modern Uzbek and English-focused certification items with guided progress.",
    duration: 10,
    level: "B2-C1",
    accent: "from-sky-500/20 via-indigo-500/20 to-purple-500/20",
    glow: "shadow-[0_0_40px_rgba(59,130,246,0.25)]",
  },
  {
    slug: "ielts",
    name: "IELTS",
    subtitle: "Academic reading simulation",
    description: "Sharpen comprehension, inference, and vocabulary with timed question sets.",
    duration: 10,
    level: "Band 6-8",
    accent: "from-cyan-500/20 via-blue-500/20 to-indigo-500/20",
    glow: "shadow-[0_0_40px_rgba(34,211,238,0.25)]",
  },
  {
    slug: "cefr",
    name: "CEFR",
    subtitle: "Language mastery checkpoints",
    description: "Assess grammar, cohesion, and accuracy across realistic CEFR-aligned prompts.",
    duration: 10,
    level: "B1-C1",
    accent: "from-indigo-500/20 via-violet-500/20 to-fuchsia-500/20",
    glow: "shadow-[0_0_40px_rgba(129,140,248,0.25)]",
  },
  {
    slug: "sat",
    name: "SAT",
    subtitle: "Verbal and evidence-based practice",
    description: "Train for evidence, structure, and precision using concise, high-intensity drills.",
    duration: 10,
    level: "1200+",
    accent: "from-blue-500/20 via-indigo-500/20 to-sky-500/20",
    glow: "shadow-[0_0_40px_rgba(96,165,250,0.25)]",
  },
];

export function getExamBySlug(slug) {
  return examCatalog.find((exam) => exam.slug === slug);
}

function getTranslatedValue(t, path) {
  if (typeof t !== "function") {
    return null;
  }

  const value = t(path);
  return value === path ? null : value;
}

export function localizeExam(exam, t) {
  if (!exam) {
    return exam;
  }

  return {
    ...exam,
    name: getTranslatedValue(t, `examCatalog.${exam.slug}.name`) ?? exam.name,
    subtitle: getTranslatedValue(t, `examCatalog.${exam.slug}.subtitle`) ?? exam.subtitle,
    description: getTranslatedValue(t, `examCatalog.${exam.slug}.description`) ?? exam.description,
    level: getTranslatedValue(t, `examCatalog.${exam.slug}.level`) ?? exam.level,
  };
}

export function getLocalizedExamBySlug(slug, t) {
  return localizeExam(getExamBySlug(slug), t);
}
