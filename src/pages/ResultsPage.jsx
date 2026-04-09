import { useMemo } from "react";
import { ArcElement, Chart as ChartJS, Legend, Tooltip } from "chart.js";
import { Doughnut } from "react-chartjs-2";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, CheckCheck, Clock3, RotateCcw, Target, TimerReset } from "lucide-react";
import useExam from "@/hooks/useExam";
import useLanguage from "@/hooks/useLanguage";
import useTheme from "@/hooks/useTheme";
import { getLocalizedExamBySlug } from "@/data/exams";
import PageTransition from "@/components/shared/PageTransition";
import PerformanceChart from "@/components/dashboard/PerformanceChart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatDuration, getDifficultyTranslationKey } from "@/lib/utils";
import { buildPerformanceSeries } from "@/utils/scoring";

ChartJS.register(ArcElement, Tooltip, Legend);

function ResultMetric({ label, value, icon: Icon, caption }) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="flex items-start justify-between gap-4 p-4 min-[360px]:p-5">
        <div className="min-w-0">
          <p className="break-words text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 break-words font-display text-3xl font-semibold leading-none min-[360px]:text-4xl">{value}</p>
          {caption ? <p className="mt-2 text-sm text-muted-foreground">{caption}</p> : null}
        </div>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/15 to-indigo-500/20 text-primary">
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
  );
}

function StatList({ title, stats, labelKey, emptyLabel, t, formatLabel = (value) => value }) {
  return (
    <Card>
      <CardHeader className="p-4 pb-0 min-[360px]:p-6 min-[360px]:pb-0">
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 p-4 min-[360px]:p-6">
        {stats.length ? stats.map((stat) => (
          <div key={stat[labelKey]} className="rounded-[24px] bg-white/70 p-4 dark:bg-slate-900/70">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-foreground">{formatLabel(stat[labelKey])}</p>
                <p className="text-sm text-muted-foreground">{t("results.correctCount", { correct: stat.correct, total: stat.total })}</p>
              </div>
              <Badge variant="secondary">{t("results.averageSeconds", { seconds: stat.averageSeconds })}</Badge>
            </div>
            <Progress value={stat.accuracy} className="mt-4 bg-slate-200/80 dark:bg-slate-800/90" />
            <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground">
              <span>{t("results.accuracy")}</span>
              <span>{stat.accuracy}%</span>
            </div>
          </div>
        )) : (
          <div className="rounded-[24px] bg-white/70 p-4 text-sm text-muted-foreground dark:bg-slate-900/70">
            {emptyLabel}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function getOptionText(question, answerId) {
  if (!question || !answerId) {
    return null;
  }

  return question.options.find((option) => option.id === answerId)?.text ?? null;
}

export default function ResultsPage() {
  const location = useLocation();
  const { latestResult, userResults, getResultQuestions } = useExam();
  const { t } = useLanguage();
  const { theme } = useTheme();
  const result = latestResult ?? userResults[0] ?? null;
  const exam = getLocalizedExamBySlug(result?.category, t);
  const resultQuestions = useMemo(() => (result ? getResultQuestions(result) : []), [getResultQuestions, result]);
  const questionMap = useMemo(() => new Map(resultQuestions.map((question) => [question.id, question])), [resultQuestions]);
  const questionResults = Array.isArray(result?.questionResults) ? result.questionResults : [];
  const enrichedQuestionResults = useMemo(
    () => questionResults.map((questionResult) => ({
      ...questionResult,
      question: questionMap.get(questionResult.id),
    })),
    [questionMap, questionResults]
  );
  const slowQuestions = useMemo(
    () => [...enrichedQuestionResults]
      .filter((questionResult) => questionResult.question)
      .sort((left, right) => right.secondsSpent - left.secondsSpent)
      .slice(0, 3),
    [enrichedQuestionResults]
  );
  const topicStats = Array.isArray(result?.topicStats) ? result.topicStats : [];
  const difficultyStats = Array.isArray(result?.difficultyStats) ? result.difficultyStats : [];
  const weakTopics = Array.isArray(result?.weakTopics) ? result.weakTopics : [];
  const allTopics = resultQuestions.length
    ? [...new Set(resultQuestions.map((question) => question.topic))]
    : Array.isArray(result?.questionTopics)
      ? result.questionTopics
      : [];
  const strengths = topicStats.length
    ? [...topicStats].sort((left, right) => right.accuracy - left.accuracy).slice(0, 3).map((stat) => stat.topic)
    : allTopics.filter((topic) => !weakTopics.includes(topic)).slice(0, 3);
  const performance = buildPerformanceSeries(
    userResults,
    exam?.name ?? t("dashboard.readyFallback"),
    (entry) => getLocalizedExamBySlug(entry.category, t)?.name ?? entry.category.toUpperCase()
  );
  const isDark = theme === "dark";
  const chartData = {
    labels: [t("results.correct"), t("results.wrong")],
    datasets: [
      {
        data: [result?.correct ?? 0, result?.wrong ?? 0],
        backgroundColor: ["rgba(34, 197, 94, 0.96)", "rgba(248, 113, 113, 0.94)"],
        borderColor: ["rgba(255, 255, 255, 0.92)", "rgba(255, 255, 255, 0.92)"],
        borderWidth: 3,
        hoverOffset: 12,
        spacing: 2,
      },
    ],
  };
  const totalTrackedSeconds = result?.totalTrackedSeconds || result?.elapsedSeconds || 0;
  const averageSecondsPerQuestion = result?.averageSecondsPerQuestion || (result?.questionCount ? Math.round(totalTrackedSeconds / result.questionCount) : 0);
  const focusTopic = topicStats[0]?.topic ?? weakTopics[0] ?? t("results.balancedReview");
  const focusDifficulty = difficultyStats[0]?.difficulty
    ? t(getDifficultyTranslationKey(difficultyStats[0].difficulty))
    : t("results.mixedDifficulty");
  const reviewItems = useMemo(
    () => enrichedQuestionResults.map((questionResult, index) => {
      const question = questionResult.question;
      return {
        ...questionResult,
        index,
        question,
        selectedText: getOptionText(question, questionResult.selectedAnswer),
        correctText: getOptionText(question, questionResult.correctAnswer),
        difficultyLabel: t(getDifficultyTranslationKey(questionResult.difficulty)),
      };
    }),
    [enrichedQuestionResults, t]
  );

  if (!result) {
    return (
      <PageTransition>
        <Card className="rounded-[28px] min-[360px]:rounded-[32px]">
          <CardContent className="p-8 text-center min-[360px]:p-10">
            <h2 className="font-display text-2xl font-semibold min-[360px]:text-3xl">{t("results.noResults")}</h2>
            <Button className="mt-6 w-full min-[420px]:w-auto" asChild>
              <Link to="/practice">{t("common.openPractice")}</Link>
            </Button>
          </CardContent>
        </Card>
      </PageTransition>
    );
  }

  return (
    <PageTransition className="space-y-3 min-[360px]:space-y-4">
      <Card className="overflow-hidden rounded-[28px] bg-gradient-to-br from-sky-500 via-indigo-500 to-purple-600 text-white min-[360px]:rounded-[32px]">
        <CardContent className="grid gap-6 p-5 min-[360px]:p-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center sm:gap-8 sm:p-8">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="secondary" className="bg-white/15 text-white">{exam?.name ?? result.category}</Badge>
              {location.state?.timedOut ? (
                <Badge variant="secondary" className="bg-white/15 text-white">
                  <TimerReset className="mr-1 h-3.5 w-3.5" />
                  {t("exam.timeoutBadge")}
                </Badge>
              ) : (
                <Badge variant="secondary" className="bg-white/15 text-white">{t("results.examFinished")}</Badge>
              )}
            </div>
            <p className="mt-5 text-[10px] uppercase tracking-[0.22em] text-white/75 min-[360px]:mt-6 min-[360px]:text-sm min-[360px]:tracking-[0.3em]">{t("results.title")}</p>
            <h2 className="mt-3 break-words font-display text-5xl font-semibold leading-none min-[360px]:text-6xl">{result.percentage}%</h2>
            <p className="mt-4 max-w-xl break-words text-white/80">
              {t("results.summaryDescription", { correct: result.correct, wrong: result.wrong })}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Badge variant="secondary" className="bg-white/15 text-white">{t("results.focusTopic", { topic: focusTopic })}</Badge>
              <Badge variant="secondary" className="bg-white/15 text-white">{t("results.focusDifficulty", { difficulty: focusDifficulty })}</Badge>
              <Badge variant="secondary" className="bg-white/15 text-white">{t("results.sessionTime", { value: formatDuration(result.elapsedSeconds ?? totalTrackedSeconds) })}</Badge>
            </div>
            <div className="mt-8 grid gap-3 min-[420px]:flex min-[420px]:flex-row">
              <Button variant="secondary" className="w-full bg-white text-slate-900 hover:bg-white/90 min-[420px]:w-auto" asChild>
                <Link to={`/exam/${result.category}`}>
                  <RotateCcw className="h-4 w-4" />
                  {t("common.retry")}
                </Link>
              </Button>
              <Button variant="secondary" className="w-full bg-white/15 text-white hover:bg-white/20 min-[420px]:w-auto" asChild>
                <Link to="/practice">
                  {t("common.openPractice")}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[260px] rounded-[28px] bg-white/10 p-4 backdrop-blur-sm min-[360px]:rounded-[32px] min-[360px]:p-5">
            <div className="h-[220px] min-[360px]:h-[260px]">
              <Doughnut
                data={chartData}
                options={{
                  responsive: true,
                  cutout: "66%",
                  plugins: {
                    legend: {
                      position: "bottom",
                      labels: {
                        color: "white",
                        usePointStyle: true,
                        pointStyle: "circle",
                        padding: 18,
                      },
                    },
                    tooltip: {
                      backgroundColor: isDark ? "rgba(15, 23, 42, 0.96)" : "rgba(255, 255, 255, 0.96)",
                      titleColor: isDark ? "rgba(248, 250, 252, 1)" : "rgba(15, 23, 42, 1)",
                      bodyColor: isDark ? "rgba(226, 232, 240, 1)" : "rgba(51, 65, 85, 1)",
                      borderColor: "rgba(255, 255, 255, 0.18)",
                      borderWidth: 1,
                    },
                  },
                }}
              />
            </div>
            <div className="mt-4 grid gap-2">
              <div className="flex items-center justify-between rounded-2xl bg-white/12 px-3 py-2 text-sm text-white/90">
                <span className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-emerald-400" />
                  {t("results.correct")}
                </span>
                <span className="font-semibold">{result.correct}</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-white/12 px-3 py-2 text-sm text-white/90">
                <span className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-rose-400" />
                  {t("results.wrong")}
                </span>
                <span className="font-semibold">{result.wrong}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4 min-[360px]:gap-4">
        <ResultMetric label={t("results.correct")} value={result.correct} icon={CheckCheck} caption={t("results.correctCaption")} />
        <ResultMetric label={t("results.wrong")} value={result.wrong} icon={Target} caption={t("results.wrongCaption")} />
        <ResultMetric label={t("results.accuracy")} value={`${result.percentage}%`} icon={ArrowRight} caption={t("results.accuracyCaption")} />
        <ResultMetric label={t("results.averagePace")} value={formatDuration(averageSecondsPerQuestion)} icon={Clock3} caption={t("results.averagePaceCaption")} />
      </div>

      <div className="grid gap-3 xl:grid-cols-[1.2fr_0.8fr] min-[360px]:gap-4">
        <PerformanceChart title={t("results.recentTrend")} labels={performance.labels} values={performance.data} palette="results" />
        <Card>
          <CardHeader className="p-4 pb-0 min-[360px]:p-6 min-[360px]:pb-0">
            <CardTitle>{t("results.sessionInsights")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 p-4 min-[360px]:p-6">
            <div className="rounded-[24px] bg-white/70 p-4 dark:bg-slate-900/70">
              <p className="text-sm text-muted-foreground">{t("results.weakTopics")}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {weakTopics.length ? weakTopics.map((topic) => <Badge key={topic}>{topic}</Badge>) : <Badge>{t("results.noMajorGaps")}</Badge>}
              </div>
            </div>
            <div className="rounded-[24px] bg-white/70 p-4 dark:bg-slate-900/70">
              <p className="text-sm text-muted-foreground">{t("results.strengths")}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {strengths.length ? strengths.map((topic) => <Badge key={topic} variant="secondary">{topic}</Badge>) : <Badge variant="secondary">{t("results.keepPracticing")}</Badge>}
              </div>
            </div>
            <div className="rounded-[24px] bg-white/70 p-4 dark:bg-slate-900/70">
              <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
                <span>{t("results.totalTrackedTime")}</span>
                <span>{formatDuration(totalTrackedSeconds)}</span>
              </div>
              <div className="mt-4 flex items-center justify-between gap-3 text-sm text-muted-foreground">
                <span>{t("results.questionCountLabel")}</span>
                <span>{result.questionCount ?? resultQuestions.length}</span>
              </div>
              <div className="mt-4 flex items-center justify-between gap-3 text-sm text-muted-foreground">
                <span>{t("results.focusDifficultyLabel")}</span>
                <span>{focusDifficulty}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-3 xl:grid-cols-2 min-[360px]:gap-4">
        <StatList title={t("results.topicPerformance")} stats={topicStats} labelKey="topic" emptyLabel={t("results.analyticsEmpty")} t={t} />
        <StatList
          title={t("results.difficultyBreakdown")}
          stats={difficultyStats}
          labelKey="difficulty"
          emptyLabel={t("results.analyticsEmpty")}
          t={t}
          formatLabel={(value) => t(getDifficultyTranslationKey(value))}
        />
      </div>

      <Card>
        <CardHeader className="p-4 pb-0 min-[360px]:p-6 min-[360px]:pb-0">
          <CardTitle>{t("results.timeReview")}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 p-4 min-[360px]:p-6 md:grid-cols-3">
          {slowQuestions.length ? slowQuestions.map((questionResult, index) => (
            <div key={questionResult.id} className="rounded-[24px] bg-white/70 p-4 dark:bg-slate-900/70">
              <div className="flex items-center justify-between gap-3">
                <Badge variant="secondary">#{index + 1} {t("results.longest")}</Badge>
                <span className="font-display text-2xl font-semibold">{formatDuration(questionResult.secondsSpent)}</span>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">{questionResult.question?.topic} - {t(getDifficultyTranslationKey(questionResult.question?.difficulty))}</p>
              <p className="mt-2 font-medium text-foreground">{questionResult.question?.question}</p>
              <p className="mt-3 text-sm text-muted-foreground">
                {questionResult.isCorrect ? t("results.slowCorrectCopy") : t("results.slowWrongCopy")}
              </p>
            </div>
          )) : (
            <div className="rounded-[24px] bg-white/70 p-4 text-sm text-muted-foreground dark:bg-slate-900/70 md:col-span-3">
              {t("results.timeReviewEmpty")}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="p-4 pb-0 min-[360px]:p-6 min-[360px]:pb-0">
          <CardTitle>{t("results.answerReviewTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-4 min-[360px]:p-6">
          {reviewItems.length ? reviewItems.map((item) => (
            <div key={item.id} className="rounded-[24px] bg-white/70 p-4 dark:bg-slate-900/70">
              <div className="flex flex-col gap-3 min-[520px]:flex-row min-[520px]:items-start min-[520px]:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{t("exam.question")} {item.index + 1}</Badge>
                    <Badge variant={item.isCorrect ? "default" : "secondary"} className={item.isCorrect ? "bg-emerald-500 text-white hover:bg-emerald-500" : "bg-rose-500 text-white hover:bg-rose-500"}>
                      {item.isCorrect ? t("results.correct") : t("results.wrong")}
                    </Badge>
                    {item.question ? <Badge variant="secondary">{item.question.topic}</Badge> : null}
                    {item.question ? <Badge variant="secondary">{item.difficultyLabel}</Badge> : null}
                  </div>
                  <p className="mt-4 font-medium text-foreground">{item.question?.question}</p>
                </div>
                <span className="text-sm text-muted-foreground">{formatDuration(item.secondsSpent)}</span>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <div className="rounded-[20px] bg-white/70 p-4 dark:bg-slate-950/50">
                  <p className="text-sm text-muted-foreground">{t("results.yourAnswer")}</p>
                  <p className="mt-2 font-medium text-foreground">{item.selectedText ?? t("results.notAnswered")}</p>
                </div>
                <div className="rounded-[20px] bg-white/70 p-4 dark:bg-slate-950/50">
                  <p className="text-sm text-muted-foreground">{t("results.correctAnswer")}</p>
                  <p className="mt-2 font-medium text-foreground">{item.correctText ?? item.correctAnswer}</p>
                </div>
              </div>

              {item.question?.explanation ? (
                <div className="mt-4 rounded-[20px] bg-gradient-to-br from-sky-500/10 via-indigo-500/10 to-purple-500/10 p-4">
                  <p className="text-sm text-muted-foreground">{t("results.explanation")}</p>
                  <p className="mt-2 text-foreground">{item.question.explanation}</p>
                </div>
              ) : null}
            </div>
          )) : (
            <div className="rounded-[24px] bg-white/70 p-4 text-sm text-muted-foreground dark:bg-slate-900/70">
              {t("results.reviewEmpty")}
            </div>
          )}
        </CardContent>
      </Card>
    </PageTransition>
  );
}
