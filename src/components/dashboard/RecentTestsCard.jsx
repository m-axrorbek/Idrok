import useLanguage from "@/hooks/useLanguage";
import { Clock3 } from "lucide-react";
import { getLocalizedExamBySlug } from "@/data/exams";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export default function RecentTestsCard({ results }) {
  const { t, language } = useLanguage();

  return (
    <Card className="h-full min-w-0 overflow-hidden">
      <CardHeader className="p-4 pb-0 min-[360px]:p-5 min-[360px]:pb-0 sm:p-6 sm:pb-0">
        <CardTitle>{t("common.recentTests")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 p-4 min-[360px]:p-5 sm:p-6">
        {results.length ? (
          results.slice(0, 4).map((result) => {
            const exam = getLocalizedExamBySlug(result.category, t);

            return (
              <div key={result.id} className="rounded-2xl bg-white/45 p-3 dark:bg-slate-900/50 min-[360px]:rounded-[20px] min-[360px]:p-3.5">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/20 to-indigo-500/20 text-primary">
                    <Clock3 className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium uppercase tracking-[0.18em] text-[11px] text-muted-foreground min-[360px]:text-xs">{exam?.name ?? result.category}</p>
                      <Badge className="shrink-0 px-2.5 py-1 text-[11px] leading-none">{result.percentage}%</Badge>
                    </div>
                    <p className="mt-1 truncate text-sm text-foreground">{formatDate(result.createdAt, language === "uz" ? "uz-UZ" : "en-US")}</p>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="rounded-2xl bg-white/45 p-4 text-sm text-muted-foreground dark:bg-slate-900/50">
            {t("dashboard.noRecentTests")}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
