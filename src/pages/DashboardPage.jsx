import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Flame, GraduationCap, Radar, Sparkles } from "lucide-react";
import useAuth from "@/hooks/useAuth";
import useExam from "@/hooks/useExam";
import useLanguage from "@/hooks/useLanguage";
import { getLocalizedExamBySlug } from "@/data/exams";
import { clamp, formatDate } from "@/lib/utils";
import { buildPerformanceSeries } from "@/utils/scoring";
import PageTransition from "@/components/shared/PageTransition";
import LeaderboardCard from "@/components/dashboard/LeaderboardCard";
import PerformanceChart from "@/components/dashboard/PerformanceChart";
import RecentTestsCard from "@/components/dashboard/RecentTestsCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

function DashboardSkeleton() {
  return (
    <div className="grid gap-3 min-[360px]:gap-4">
      <Skeleton className="h-56 rounded-[28px] min-[360px]:rounded-[32px]" />
      <div className="grid gap-3 lg:grid-cols-4 min-[360px]:gap-4">
        <Skeleton className="h-36 rounded-[24px] min-[360px]:rounded-[28px]" />
        <Skeleton className="h-36 rounded-[24px] min-[360px]:rounded-[28px]" />
        <Skeleton className="h-36 rounded-[24px] min-[360px]:rounded-[28px]" />
        <Skeleton className="h-36 rounded-[24px] min-[360px]:rounded-[28px]" />
      </div>
      <div className="grid gap-3 xl:grid-cols-[1.5fr_1fr] min-[360px]:gap-4">
        <Skeleton className="h-[320px] rounded-[24px] min-[360px]:h-[360px] min-[360px]:rounded-[28px]" />
        <Skeleton className="h-[320px] rounded-[24px] min-[360px]:h-[360px] min-[360px]:rounded-[28px]" />
      </div>
    </div>
  );
}

function MetricCard({ label, value, icon: Icon, caption }) {
  return (
    <Card className="h-full overflow-hidden">
      <CardContent className="p-4 min-[360px]:p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="min-w-0 break-words text-sm leading-5 text-muted-foreground">{label}</p>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/15 to-indigo-500/20 text-primary min-[360px]:h-11 min-[360px]:w-11">
            <Icon className="h-5 w-5" />
          </div>
        </div>
        <p className="mt-4 break-words font-display text-3xl font-semibold leading-none min-[360px]:mt-5 min-[360px]:text-4xl">{value}</p>
        <p className="mt-2 break-words text-sm leading-5 text-muted-foreground">{caption}</p>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { currentUser } = useAuth();
  const { userResults, leaderboard, refreshExamData } = useExam();
  const { t, language } = useLanguage();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    refreshExamData();
    const timer = window.setTimeout(() => setIsLoading(false), 700);
    return () => window.clearTimeout(timer);
  }, [refreshExamData]);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const totalTests = userResults.length;
  const bestScore = userResults.length ? Math.max(...userResults.map((result) => result.percentage)) : 0;
  const averageScore = userResults.length
    ? Math.round(userResults.reduce((total, result) => total + result.percentage, 0) / userResults.length)
    : 0;
  const readiness = clamp(Math.round((averageScore + bestScore) / 2) + totalTests * 3, 0, 100);
  const performance = buildPerformanceSeries(
    userResults,
    t("dashboard.readyFallback"),
    (result) => getLocalizedExamBySlug(result.category, t)?.name ?? result.category.toUpperCase()
  );
  const latestResult = userResults[0] ?? null;

  return (
    <PageTransition className="min-w-0 space-y-3 min-[360px]:space-y-4">
      <Card className="overflow-hidden rounded-[28px] bg-gradient-to-br from-sky-500 via-indigo-500 to-purple-600 text-white min-[360px]:rounded-[32px]">
        <CardContent className="grid gap-6 p-5 min-[360px]:p-6 sm:grid-cols-[1.1fr_0.9fr] sm:gap-8 sm:p-10">
          <div className="min-w-0">
            <Badge variant="secondary" className="bg-white/15 text-white">{t("common.workspace")}</Badge>
            <p className="mt-5 text-[10px] uppercase tracking-[0.22em] text-white/75 min-[360px]:mt-6 min-[360px]:text-sm min-[360px]:tracking-[0.3em]">{t("dashboard.welcome")}</p>
            <h2 className="mt-3 break-words font-display text-3xl font-semibold leading-tight min-[360px]:text-4xl">{currentUser.name}</h2>
            <p className="mt-4 max-w-xl break-words text-white/80">{t("dashboard.improving")}</p>
            <div className="mt-8 grid gap-3 min-[420px]:flex min-[420px]:flex-row">
              <Button variant="secondary" className="w-full bg-white text-slate-900 hover:bg-white/90 min-[420px]:w-auto" asChild>
                <Link to="/practice">
                  {t("dashboard.openPractice")}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button variant="secondary" className="w-full bg-white/15 text-white hover:bg-white/20 min-[420px]:w-auto" asChild>
                <Link to="/results">{t("common.viewResults")}</Link>
              </Button>
            </div>
          </div>
          <div className="grid gap-4">
            <div className="rounded-[24px] bg-white/12 p-4 backdrop-blur-sm min-[360px]:rounded-[28px] min-[360px]:p-5">
              <div className="flex items-center justify-between gap-3 text-sm text-white/80">
                <span>{t("dashboard.readiness")}</span>
                <span>{readiness}%</span>
              </div>
              <Progress value={readiness} className="mt-4 bg-white/20" />
            </div>
            <div className="grid grid-cols-1 gap-4 min-[340px]:grid-cols-2">
              <div className="rounded-[24px] bg-white/12 p-4 backdrop-blur-sm min-[360px]:rounded-[28px] min-[360px]:p-5">
                <p className="text-sm text-white/80">{t("dashboard.testsCompleted")}</p>
                <p className="mt-3 font-display text-3xl font-semibold">{totalTests}</p>
              </div>
              <div className="rounded-[24px] bg-white/12 p-4 backdrop-blur-sm min-[360px]:rounded-[28px] min-[360px]:p-5">
                <p className="text-sm text-white/80">{t("dashboard.bestScore")}</p>
                <p className="mt-3 font-display text-3xl font-semibold">{bestScore}%</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4 min-[360px]:gap-4">
        <MetricCard label={t("dashboard.testsCompleted")} value={totalTests} icon={GraduationCap} caption={t("dashboard.metricTestsCaption")} />
        <MetricCard label={t("dashboard.averageScore")} value={`${averageScore}%`} icon={Radar} caption={t("dashboard.metricAverageCaption")} />
        <MetricCard label={t("dashboard.bestScore")} value={`${bestScore}%`} icon={Sparkles} caption={t("dashboard.metricBestCaption")} />
        <MetricCard label={t("dashboard.readiness")} value={`${readiness}%`} icon={Flame} caption={t("dashboard.metricReadinessCaption")} />
      </div>

      <div className="grid min-w-0 gap-3 xl:grid-cols-[1.45fr_1fr] min-[360px]:gap-4">
        <div className="min-w-0"><PerformanceChart title={t("dashboard.recentPerformance")} labels={performance.labels} values={performance.data} /></div>
        <div className="min-w-0"><LeaderboardCard rows={leaderboard} /></div>
      </div>

      <div className="grid min-w-0 gap-3 xl:grid-cols-[1fr_0.9fr] min-[360px]:gap-4">
        <div className="min-w-0"><RecentTestsCard results={userResults} /></div>
        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="p-4 pb-0 min-[360px]:p-6 min-[360px]:pb-0">
            <CardTitle>{t("dashboard.progressOverview")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 p-4 min-[360px]:p-6">
            <div className="rounded-[24px] bg-white/45 p-4 dark:bg-slate-900/50">
              <p className="text-sm text-muted-foreground">{t("dashboard.latestAttempt")}</p>
              {latestResult ? (
                <>
                  <p className="mt-2 font-display text-3xl font-semibold text-foreground">{latestResult.percentage}%</p>
                  <p className="mt-2 text-sm text-muted-foreground">{formatDate(latestResult.createdAt, language === "uz" ? "uz-UZ" : "en-US")}</p>
                </>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">{t("dashboard.noAttemptCopy")}</p>
              )}
            </div>
            <div className="rounded-[24px] bg-gradient-to-br from-sky-500/10 via-indigo-500/10 to-purple-500/10 p-4 min-[360px]:rounded-[28px] min-[360px]:p-5">
              <p className="text-sm text-muted-foreground">{t("dashboard.motivationTitle")}</p>
              <p className="mt-3 text-sm text-foreground">{t("dashboard.motivationCopy")}</p>
              <Button className="mt-5 w-full min-[420px]:w-auto" asChild>
                <Link to="/practice">{t("dashboard.openPractice")}</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
}
