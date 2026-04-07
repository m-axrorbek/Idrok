const DEFAULT_PROVIDER_NAME = "START O'quv Markazi";
const CATEGORY_ENDPOINTS = {
  "milliy-sertifikat": "/data/questions/milliy-sertifikat.json",
  ielts: "/data/questions/ielts.json",
  cefr: "/data/questions/cefr.json",
  sat: "/data/questions/sat.json",
};

function buildOptionId(index) {
  return String.fromCharCode(97 + index);
}

function normalizeOption(option, index) {
  if (typeof option === "string" && option.trim()) {
    return {
      id: buildOptionId(index),
      text: option.trim(),
    };
  }

  if (option && typeof option === "object" && typeof option.text === "string" && option.text.trim()) {
    return {
      id: String(option.id || buildOptionId(index)).trim().toLowerCase(),
      text: option.text.trim(),
    };
  }

  return null;
}

function normalizeCorrectAnswer(correctAnswer, options) {
  if (typeof correctAnswer === "string") {
    const normalizedAnswer = correctAnswer.trim().toLowerCase();
    return options.some((option) => option.id === normalizedAnswer) ? normalizedAnswer : null;
  }

  if (typeof correctAnswer === "number") {
    return options[correctAnswer]?.id ?? null;
  }

  return null;
}

function normalizeQuestion(question, fallbackCategory, index) {
  if (!question || typeof question !== "object") {
    return null;
  }

  const options = Array.isArray(question.options)
    ? question.options.map((option, optionIndex) => normalizeOption(option, optionIndex)).filter(Boolean)
    : [];

  const correctAnswer = normalizeCorrectAnswer(question.correctAnswer, options);

  if (!question.question || !options.length || !correctAnswer) {
    return null;
  }

  const category = question.category || question.exam || fallbackCategory;

  return {
    id: question.id || `${category}-${index + 1}`,
    category,
    exam: question.exam || category,
    topic: question.topic || "General",
    difficulty: question.difficulty || "medium",
    question: question.question,
    options,
    correctAnswer,
    explanation: typeof question.explanation === "string" ? question.explanation : "",
  };
}

function normalizeExamEntries(entries, fallbackCategory) {
  return Array.isArray(entries)
    ? entries.map((question, index) => normalizeQuestion(question, fallbackCategory, index)).filter(Boolean)
    : [];
}

function normalizeExamMap(rawExamMap) {
  if (!rawExamMap || typeof rawExamMap !== "object" || Array.isArray(rawExamMap)) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(rawExamMap).map(([category, questions]) => [
      category,
      normalizeExamEntries(questions, category),
    ])
  );
}

function normalizePayload(payload, fallbackCategory = null) {
  if (Array.isArray(payload)) {
    if (!fallbackCategory) {
      return {};
    }

    return {
      [fallbackCategory]: normalizeExamEntries(payload, fallbackCategory),
    };
  }

  if (payload?.exams || payload?.questions) {
    return normalizeExamMap(payload.exams || payload.questions);
  }

  return normalizeExamMap(payload);
}

async function fetchJsonOptional(url) {
  try {
    const response = await fetch(url, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      return null;
    }

    return response.json();
  } catch (error) {
    return null;
  }
}

export async function loadQuestionFeed() {
  const categoryPayloads = await Promise.all(
    Object.entries(CATEGORY_ENDPOINTS).map(async ([category, endpoint]) => [
      category,
      await fetchJsonOptional(endpoint),
    ])
  );

  const exams = {};

  categoryPayloads.forEach(([category, payload]) => {
    if (!payload) {
      return;
    }

    const normalized = normalizePayload(payload, category);
    if (normalized[category]?.length) {
      exams[category] = normalized[category];
    }
  });

  return {
    provider: DEFAULT_PROVIDER_NAME,
    updatedAt: null,
    exams,
  };
}
