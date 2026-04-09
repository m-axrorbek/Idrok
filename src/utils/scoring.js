function buildStatsArray(statsMap, labelKey) {
  return [...statsMap.values()]
    .map((stat) => ({
      [labelKey]: stat[labelKey],
      total: stat.total,
      correct: stat.correct,
      wrong: stat.total - stat.correct,
      accuracy: stat.total ? Math.round((stat.correct / stat.total) * 100) : 0,
      totalSeconds: stat.totalSeconds,
      averageSeconds: stat.total ? Math.round(stat.totalSeconds / stat.total) : 0,
    }))
    .sort((left, right) => {
      if (left.accuracy !== right.accuracy) {
        return left.accuracy - right.accuracy;
      }

      if (right.wrong !== left.wrong) {
        return right.wrong - left.wrong;
      }

      return right.total - left.total;
    });
}

export function calculateScore(questions, answers, questionTimings = {}) {
  let correct = 0;
  const topicStatsMap = new Map();
  const difficultyStatsMap = new Map();
  const questionResults = [];

  questions.forEach((question) => {
    const isCorrect = answers[question.id] === question.correctAnswer;
    const secondsSpent = Math.max(0, Math.round(Number(questionTimings[question.id] ?? 0)));

    if (isCorrect) {
      correct += 1;
    }

    const topicStat = topicStatsMap.get(question.topic) ?? {
      topic: question.topic,
      total: 0,
      correct: 0,
      totalSeconds: 0,
    };
    topicStat.total += 1;
    topicStat.correct += isCorrect ? 1 : 0;
    topicStat.totalSeconds += secondsSpent;
    topicStatsMap.set(question.topic, topicStat);

    const difficulty = String(question.difficulty || "medium").toLowerCase();
    const difficultyStat = difficultyStatsMap.get(difficulty) ?? {
      difficulty,
      total: 0,
      correct: 0,
      totalSeconds: 0,
    };
    difficultyStat.total += 1;
    difficultyStat.correct += isCorrect ? 1 : 0;
    difficultyStat.totalSeconds += secondsSpent;
    difficultyStatsMap.set(difficulty, difficultyStat);

    questionResults.push({
      id: question.id,
      topic: question.topic,
      difficulty,
      selectedAnswer: answers[question.id] ?? null,
      correctAnswer: question.correctAnswer,
      isCorrect,
      secondsSpent,
    });
  });

  const totalQuestions = questions.length;
  const wrong = totalQuestions - correct;
  const percentage = totalQuestions ? Math.round((correct / totalQuestions) * 100) : 0;
  const topicStats = buildStatsArray(topicStatsMap, "topic");
  const difficultyStats = buildStatsArray(difficultyStatsMap, "difficulty");
  const weakTopics = topicStats
    .filter((stat) => stat.wrong > 0)
    .slice(0, 3)
    .map((stat) => stat.topic);
  const totalTrackedSeconds = questionResults.reduce((total, question) => total + question.secondsSpent, 0);
  const averageSecondsPerQuestion = totalQuestions ? Math.round(totalTrackedSeconds / totalQuestions) : 0;

  return {
    score: correct,
    correct,
    wrong,
    percentage,
    weakTopics,
    topicStats,
    difficultyStats,
    averageSecondsPerQuestion,
    totalTrackedSeconds,
    questionResults,
  };
}

export function buildPerformanceSeries(
  results,
  fallbackLabel,
  labelResolver = (result) => result.category.toUpperCase()
) {
  const recent = [...results].slice(0, 6).reverse();

  if (!recent.length) {
    return {
      labels: [fallbackLabel],
      data: [0],
    };
  }

  return {
    labels: recent.map((result) => labelResolver(result)),
    data: recent.map((result) => result.percentage),
  };
}
