import useLanguage from "@/hooks/useLanguage";
import { Trophy } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getInitials } from "@/lib/utils";

export default function LeaderboardCard({ rows }) {
  const { t } = useLanguage();

  return (
    <Card className="h-full min-w-0 overflow-hidden">
      <CardHeader className="p-4 pb-0 min-[360px]:p-5 min-[360px]:pb-0 sm:p-6 sm:pb-0">
        <CardTitle className="flex items-center gap-2 break-words text-lg min-[360px]:text-xl">
          <Trophy className="h-5 w-5 shrink-0 text-amber-500" /> {t("common.leaderboard")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 p-4 min-[360px]:p-5 sm:p-6">
        {rows.length ? (
          rows.slice(0, 5).map((row, index) => (
            <div key={row.id} className="rounded-2xl bg-white/45 p-3 dark:bg-slate-900/50 min-[360px]:rounded-[20px] min-[360px]:p-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-indigo-500 text-sm font-semibold text-white min-[360px]:h-10 min-[360px]:w-10">
                  {index + 1}
                </div>
                <Avatar className="h-11 w-11 shrink-0 min-[360px]:h-12 min-[360px]:w-12">
                  <AvatarImage src={row.avatar} alt={row.name} />
                  <AvatarFallback>{getInitials(row.name)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium leading-tight">{row.name}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <p className="min-w-0 text-xs text-muted-foreground">{translate(t("leaderboard.testsCompleted"), { count: row.testsTaken })}</p>
                    <Badge className="shrink-0 px-2.5 py-1 text-[11px] leading-none">{row.bestScore}%</Badge>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-2xl bg-white/45 p-4 text-sm text-muted-foreground dark:bg-slate-900/50">
            {t("leaderboard.empty")}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function translate(template, params = {}) {
  return Object.entries(params).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, String(value)),
    template
  );
}