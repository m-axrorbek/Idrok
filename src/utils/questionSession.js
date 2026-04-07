export const EXAM_SESSION_QUESTION_COUNT = 10;

function shuffleQuestions(questions) {
  const items = [...questions];

  for (let index = items.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [items[index], items[swapIndex]] = [items[swapIndex], items[index]];
  }

  return items;
}

function normalizeHistory(questionPool, questionHistory) {
  const availableIds = new Set(questionPool.map((question) => question.id));

  return Array.isArray(questionHistory)
    ? questionHistory.filter((questionId) => availableIds.has(questionId))
    : [];
}

function normalizeDifficulty(difficulty = "medium") {
  const cleanDifficulty = String(difficulty).trim().toLowerCase();
  return cleanDifficulty || "medium";
}

function buildWeaknessProfile(userResults = []) {
  const topicWeights = new Map();
  const difficultyWeights = new Map();

  userResults.forEach((result) => {
    if (Array.isArray(result.topicStats) && result.topicStats.length) {
      result.topicStats.forEach((stat) => {
        if (!stat?.topic) {
          return;
        }

        const wrong = Number(stat.wrong) || 0;
        const total = Number(stat.total) || 0;
        const accuracyGap = Math.max(0, 100 - (Number(stat.accuracy) || 0));
        const weight = wrong * 2 + total * 0.35 + accuracyGap * 0.04;
        topicWeights.set(stat.topic, (topicWeights.get(stat.topic) ?? 0) + weight);
      });
    } else if (Array.isArray(result.weakTopics)) {
      result.weakTopics.forEach((topic, index) => {
        if (!topic) {
          return;
        }

        topicWeights.set(topic, (topicWeights.get(topic) ?? 0) + Math.max(1, 3 - index));
      });
    }

    if (Array.isArray(result.difficultyStats) && result.difficultyStats.length) {
      result.difficultyStats.forEach((stat) => {
        const difficulty = normalizeDifficulty(stat?.difficulty);
        const wrong = Number(stat?.wrong) || 0;
        const total = Number(stat?.total) || 0;
        const accuracyGap = Math.max(0, 100 - (Number(stat?.accuracy) || 0));
        const weight = wrong * 1.6 + total * 0.2 + accuracyGap * 0.035;
        difficultyWeights.set(difficulty, (difficultyWeights.get(difficulty) ?? 0) + weight);
      });
    }
  });

  return { topicWeights, difficultyWeights };
}

function buildDifficultyTargets(questionPool, sessionSize, difficultyWeights) {
  const counts = new Map();
  questionPool.forEach((question) => {
    const difficulty = normalizeDifficulty(question.difficulty);
    counts.set(difficulty, (counts.get(difficulty) ?? 0) + 1);
  });

  const entries = [...counts.entries()]
    .map(([difficulty, count]) => ({ difficulty, count, weight: difficultyWeights.get(difficulty) ?? 0 }))
    .sort((left, right) => {
      if (right.weight !== left.weight) {
        return right.weight - left.weight;
      }

      return right.count - left.count;
    });

  const targets = new Map();
  let allocated = 0;

  entries.forEach(({ difficulty, count }) => {
    const baseTarget = Math.max(1, Math.round((count / questionPool.length) * sessionSize));
    const adjustedTarget = Math.min(count, baseTarget + (difficultyWeights.get(difficulty) ? 1 : 0));
    targets.set(difficulty, adjustedTarget);
    allocated += adjustedTarget;
  });

  while (allocated > sessionSize) {
    const reducible = entries.find(({ difficulty }) => (targets.get(difficulty) ?? 0) > 1);
    if (!reducible) {
      break;
    }

    targets.set(reducible.difficulty, (targets.get(reducible.difficulty) ?? 0) - 1);
    allocated -= 1;
  }

  while (allocated < sessionSize) {
    const expandable = entries.find(({ difficulty, count }) => (targets.get(difficulty) ?? 0) < count);
    if (!expandable) {
      break;
    }

    targets.set(expandable.difficulty, (targets.get(expandable.difficulty) ?? 0) + 1);
    allocated += 1;
  }

  return targets;
}

function getTopicSoftCap(questionPool, sessionSize) {
  const topicCount = new Set(questionPool.map((question) => question.topic)).size;
  if (topicCount <= 1) {
    return sessionSize;
  }

  return Math.max(2, Math.ceil(sessionSize / Math.min(topicCount, sessionSize)) + 1);
}

function scoreQuestion(question, context) {
  const {
    lastSeenAt,
    topicWeights,
    difficultyWeights,
    selectedTopicCounts,
    selectedDifficultyCounts,
    difficultyTargets,
    topicSoftCap,
    maxHistoryIndex,
  } = context;

  const difficulty = normalizeDifficulty(question.difficulty);
  const selectedTopicCount = selectedTopicCounts.get(question.topic) ?? 0;
  const selectedDifficultyCount = selectedDifficultyCounts.get(difficulty) ?? 0;
  const targetDifficultyCount = difficultyTargets.get(difficulty) ?? 0;
  const topicWeight = topicWeights.get(question.topic) ?? 0;
  const difficultyWeight = difficultyWeights.get(difficulty) ?? 0;
  const seenIndex = lastSeenAt.get(question.id);
  const freshnessScore = seenIndex === undefined
    ? 1000
    : Math.max(0, (maxHistoryIndex - seenIndex + 1) * 0.65);
  const topicBonus = topicWeight * 12;
  const difficultyBonus = difficultyWeight * 8;
  const topicDiversityPenalty = selectedTopicCount * 24;
  const difficultyPenalty = selectedDifficultyCount >= targetDifficultyCount && targetDifficultyCount > 0
    ? (selectedDifficultyCount - targetDifficultyCount + 1) * 18
    : selectedDifficultyCount * 6;
  const topicOverflowPenalty = selectedTopicCount >= topicSoftCap ? (selectedTopicCount - topicSoftCap + 1) * 50 : 0;
  const noveltyBonus = selectedTopicCount === 0 ? 10 : 0;
  const difficultyBalanceBonus = targetDifficultyCount > selectedDifficultyCount ? 12 : 0;

  return freshnessScore + topicBonus + difficultyBonus + noveltyBonus + difficultyBalanceBonus
    - topicDiversityPenalty - difficultyPenalty - topicOverflowPenalty;
}

export function buildExamSessionQuestions(
  questionPool,
  {
    questionHistory = [],
    userResults = [],
    questionCount = EXAM_SESSION_QUESTION_COUNT,
  } = {}
) {
  if (!Array.isArray(questionPool) || !questionPool.length) {
    return [];
  }

  const sessionSize = Math.min(questionCount, questionPool.length);
  const cleanHistory = normalizeHistory(questionPool, questionHistory);
  const lastSeenAt = new Map();
  cleanHistory.forEach((questionId, index) => {
    lastSeenAt.set(questionId, index);
  });

  const { topicWeights, difficultyWeights } = buildWeaknessProfile(userResults);
  const difficultyTargets = buildDifficultyTargets(questionPool, sessionSize, difficultyWeights);
  const topicSoftCap = getTopicSoftCap(questionPool, sessionSize);
  const selectedQuestions = [];
  const selectedTopicCounts = new Map();
  const selectedDifficultyCounts = new Map();
  const remainingQuestions = shuffleQuestions(questionPool);

  while (selectedQuestions.length < sessionSize && remainingQuestions.length) {
    const scoredCandidates = remainingQuestions
      .map((question) => ({
        question,
        score: scoreQuestion(question, {
          lastSeenAt,
          topicWeights,
          difficultyWeights,
          selectedTopicCounts,
          selectedDifficultyCounts,
          difficultyTargets,
          topicSoftCap,
          maxHistoryIndex: cleanHistory.length,
        }),
      }))
      .sort((left, right) => right.score - left.score);

    const nextQuestion = scoredCandidates[0]?.question;
    if (!nextQuestion) {
      break;
    }

    selectedQuestions.push(nextQuestion);
    selectedTopicCounts.set(nextQuestion.topic, (selectedTopicCounts.get(nextQuestion.topic) ?? 0) + 1);

    const difficulty = normalizeDifficulty(nextQuestion.difficulty);
    selectedDifficultyCounts.set(difficulty, (selectedDifficultyCounts.get(difficulty) ?? 0) + 1);

    const removeIndex = remainingQuestions.findIndex((question) => question.id === nextQuestion.id);
    remainingQuestions.splice(removeIndex, 1);
  }

  return shuffleQuestions(selectedQuestions);
}


