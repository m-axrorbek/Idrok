import { ArcElement, Chart as ChartJS, Legend, Tooltip } from "chart.js";
import { Doughnut } from "react-chartjs-2";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, CheckCheck, Clock3, RotateCcw, Target, TimerReset } from "lucide-react";
import useExam from "@/hooks/useExam";
import useLanguage from "@/hooks/useLanguage";
import useTheme from "@/hooks/useTheme";
import PageTransition from "@/components/shared/PageTransition";
import PerformanceChart from "@/components/dashboard/PerformanceChart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatDuration } from "@/lib/utils";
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

function StatList({ title, stats, labelKey }) {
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
                <p className="font-medium capitalize text-foreground">{stat[labelKey]}</p>
                <p className="text-sm text-muted-foreground">{stat.correct}/{stat.total} correct</p>
              </div>
              <Badge variant="secondary">{stat.averageSeconds}s avg</Badge>
            </div>
            <Progress value={stat.accuracy} className="mt-4 bg-slate-200/80 dark:bg-slate-800/90" />
            <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground">
              <span>Accuracy</span>
              <span>{stat.accuracy}%</span>
            </div>
          </div>
        )) : (
          <div className="rounded-[24px] bg-white/70 p-4 text-sm text-muted-foreground dark:bg-slate-900/70">
            Analytics will appear after you complete a timed session.
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function ResultsPage() {
  const location = useLocation();
  const { latestResult, userResults, getResultQuestions, getExamBySlug } = useExam();
  const { t } = useLanguage();
  const { theme } = useTheme();
  const result = latestResult ?? userResults[0];

  if (!result) {
    return (
      <PageTransition>
        <Card className="rounded-[28px] min-[360px]:rounded-[32px]">
          <CardContent className="p-8 text-center min-[360px]:p-10">
            <h2 className="font-display text-2xl font-semibold min-[360px]:text-3xl">{t("results.noResults")}</h2>
            <Button className="mt-6 w-full min-[420px]:w-auto" asChild>
              <Link to="/dashboard">Back to dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </PageTransition>
    );
  }

  const exam = getExamBySlug(result.category);
  const resultQuestions = getResultQuestions(result);
  const questionMap = new Map(resultQuestions.map((question) => [question.id, question]));
  const questionResults = Array.isArray(result.questionResults) ? result.questionResults : [];
  const enrichedQuestionResults = questionResults.map((questionResult) => ({
    ...questionResult,
    question: questionMap.get(questionResult.id),
  }));
  const slowQuestions = [...enrichedQuestionResults]
    .filter((questionResult) => questionResult.question)
    .sort((left, right) => right.secondsSpent - left.secondsSpent)
    .slice(0, 3);
  const topicStats = Array.isArray(result.topicStats) ? result.topicStats : [];
  const difficultyStats = Array.isArray(result.difficultyStats) ? result.difficultyStats : [];
  const weakTopics = Array.isArray(result.weakTopics) ? result.weakTopics : [];
  const allTopics = resultQuestions.length
    ? [...new Set(resultQuestions.map((question) => question.topic))]
    : Array.isArray(result.questionTopics)
      ? result.questionTopics
      : [];
  const strengths = topicStats.length
    ? [...topicStats].sort((left, right) => right.accuracy - left.accuracy).slice(0, 3).map((stat) => stat.topic)
    : allTopics.filter((topic) => !weakTopics.includes(topic)).slice(0, 3);
  const performance = buildPerformanceSeries(userResults, (exam?.name ?? result.category).toUpperCase());
  const isDark = theme === "dark";
  const chartData = {
    labels: [t("results.correct"), t("results.wrong")],
    datasets: [
      {
        data: [result.correct, result.wrong],
        backgroundColor: ["rgba(34, 197, 94, 0.96)", "rgba(248, 113, 113, 0.94)"],
        borderColor: ["rgba(255, 255, 255, 0.92)", "rgba(255, 255, 255, 0.92)"],
        borderWidth: 3,
        hoverOffset: 12,
        spacing: 2,
      },
    ],
  };
  const totalTrackedSeconds = result.totalTrackedSeconds || result.elapsedSeconds || 0;
  const averageSecondsPerQuestion = result.averageSecondsPerQuestion || (result.questionCount ? Math.round(totalTrackedSeconds / result.questionCount) : 0);
  const focusTopic = topicStats[0]?.topic ?? weakTopics[0] ?? "Balanced review";
  const focusDifficulty = difficultyStats[0]?.difficulty ?? "mixed";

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
                  Vaqt tugadi
                </Badge>
              ) : (
                <Badge variant="secondary" className="bg-white/15 text-white">Imtihon yakunlandi</Badge>
              )}
            </div>
            <p className="mt-5 text-[10px] uppercase tracking-[0.22em] text-white/75 min-[360px]:mt-6 min-[360px]:text-sm min-[360px]:tracking-[0.3em]">{t("results.title")}</p>
            <h2 className="mt-3 break-words font-display text-5xl font-semibold leading-none min-[360px]:text-6xl">{result.percentage}%</h2>
            <p className="mt-4 max-w-xl break-words text-white/80">
              Siz {result.correct} ta savolni to'g'ri, {result.wrong} ta savolni xato ishladingiz. Pastdagi analytics qaysi topic, qaysi difficulty va qaysi savollarda ko'proq vaqt ketganini ko'rsatadi.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Badge variant="secondary" className="bg-white/15 text-white">Topic focus: {focusTopic}</Badge>
              <Badge variant="secondary" className="bg-white/15 text-white">Difficulty focus: {focusDifficulty}</Badge>
              <Badge variant="secondary" className="bg-white/15 text-white">Session time: {formatDuration(result.elapsedSeconds ?? totalTrackedSeconds)}</Badge>
            </div>
            <div className="mt-8 grid gap-3 min-[420px]:flex min-[420px]:flex-row">
              <Button variant="secondary" className="w-full bg-white text-slate-900 hover:bg-white/90 min-[420px]:w-auto" asChild>
                <Link to={`/exam/${result.category}`}>
                  <RotateCcw className="h-4 w-4" />
                  {t("common.retry")}
                </Link>
              </Button>
              <Button variant="secondary" className="w-full bg-white/15 text-white hover:bg-white/20 min-[420px]:w-auto" asChild>
                <Link to="/dashboard">
                  Back to dashboard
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
                  Correct answers
                </span>
                <span className="font-semibold">{result.correct}</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-white/12 px-3 py-2 text-sm text-white/90">
                <span className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-rose-400" />
                  Wrong answers
                </span>
                <span className="font-semibold">{result.wrong}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4 min-[360px]:gap-4">
        <ResultMetric label={t("results.correct")} value={result.correct} icon={CheckCheck} caption="Correctly solved items" />
        <ResultMetric label={t("results.wrong")} value={result.wrong} icon={Target} caption="Questions to revisit" />
        <ResultMetric label={t("results.accuracy")} value={`${result.percentage}%`} icon={ArrowRight} caption="Overall hit rate" />
        <ResultMetric label="Avg pace" value={formatDuration(averageSecondsPerQuestion)} icon={Clock3} caption="Average time per question" />
      </div>

      <div className="grid gap-3 xl:grid-cols-[1.2fr_0.8fr] min-[360px]:gap-4">
        <PerformanceChart title="Recent score trend" labels={performance.labels} values={performance.data} palette="results" />
        <Card>
          <CardHeader className="p-4 pb-0 min-[360px]:p-6 min-[360px]:pb-0">
            <CardTitle>Session insights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 p-4 min-[360px]:p-6">
            <div className="rounded-[24px] bg-white/70 p-4 dark:bg-slate-900/70">
              <p className="text-sm text-muted-foreground">Weak topics</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {weakTopics.length ? weakTopics.map((topic) => <Badge key={topic}>{topic}</Badge>) : <Badge>No major gaps detected</Badge>}
              </div>
            </div>
            <div className="rounded-[24px] bg-white/70 p-4 dark:bg-slate-900/70">
              <p className="text-sm text-muted-foreground">Strengths</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {strengths.length ? strengths.map((topic) => <Badge key={topic} variant="secondary">{topic}</Badge>) : <Badge variant="secondary">Keep practicing</Badge>}
              </div>
            </div>
            <div className="rounded-[24px] bg-white/70 p-4 dark:bg-slate-900/70">
              <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
                <span>Total tracked time</span>
                <span>{formatDuration(totalTrackedSeconds)}</span>
              </div>
              <div className="mt-4 flex items-center justify-between gap-3 text-sm text-muted-foreground">
                <span>Question count</span>
                <span>{result.questionCount ?? resultQuestions.length}</span>
              </div>
              <div className="mt-4 flex items-center justify-between gap-3 text-sm text-muted-foreground">
                <span>Focus difficulty</span>
                <span className="capitalize">{focusDifficulty}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-3 xl:grid-cols-2 min-[360px]:gap-4">
        <StatList title="Topic performance" stats={topicStats} labelKey="topic" />
        <StatList title="Difficulty breakdown" stats={difficultyStats} labelKey="difficulty" />
      </div>

      <Card>
        <CardHeader className="p-4 pb-0 min-[360px]:p-6 min-[360px]:pb-0">
          <CardTitle>Time review</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 p-4 min-[360px]:p-6 md:grid-cols-3">
          {slowQuestions.length ? slowQuestions.map((questionResult, index) => (
            <div key={questionResult.id} className="rounded-[24px] bg-white/70 p-4 dark:bg-slate-900/70">
              <div className="flex items-center justify-between gap-3">
                <Badge variant="secondary">#{index + 1} longest</Badge>
                <span className="font-display text-2xl font-semibold">{formatDuration(questionResult.secondsSpent)}</span>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">{questionResult.question?.topic} • {questionResult.question?.difficulty}</p>
              <p className="mt-2 font-medium text-foreground">{questionResult.question?.question}</p>
              <p className="mt-3 text-sm text-muted-foreground">
                {questionResult.isCorrect ? "Answered correctly after a longer read." : "Needed more time and still missed the answer."}
              </p>
            </div>
          )) : (
            <div className="rounded-[24px] bg-white/70 p-4 text-sm text-muted-foreground dark:bg-slate-900/70 md:col-span-3">
              Per-question timing will appear after a full timed session with autosave enabled.
            </div>
          )}
        </CardContent>
      </Card>
    </PageTransition>
  );
}
