import { useMemo } from "react";
import { ArrowRight, BrainCircuit, CheckCheck, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import useExam from "@/hooks/useExam";
import useLanguage from "@/hooks/useLanguage";
import { localizeExam } from "@/data/exams";
import PageTransition from "@/components/shared/PageTransition";
import ExamCategoryCard from "@/components/shared/ExamCategoryCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

function PracticeFeature({ icon: Icon, title, description }) {
  return (
    <div className="rounded-[24px] bg-white/50 p-4 dark:bg-slate-900/50">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/15 to-indigo-500/20 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-4 font-medium text-foreground">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

export default function PracticePage() {
  const { examCatalog } = useExam();
  const { t } = useLanguage();
  const localizedExamCatalog = useMemo(
    () => examCatalog.map((exam) => localizeExam(exam, t)),
    [examCatalog, t]
  );

  return (
    <PageTransition className="space-y-3 min-[360px]:space-y-4">
      <Card className="overflow-hidden rounded-[28px] bg-gradient-to-br from-sky-500 via-indigo-500 to-purple-600 text-white min-[360px]:rounded-[32px]">
        <CardContent className="grid gap-6 p-5 min-[360px]:p-6 lg:grid-cols-[1.05fr_0.95fr] sm:gap-8 sm:p-8">
          <div className="min-w-0">
            <Badge variant="secondary" className="bg-white/15 text-white">{t("practice.badge")}</Badge>
            <p className="mt-5 text-[10px] uppercase tracking-[0.22em] text-white/75 min-[360px]:mt-6 min-[360px]:text-sm min-[360px]:tracking-[0.3em]">
              {t("practice.eyebrow")}
            </p>
            <h2 className="mt-3 break-words font-display text-3xl font-semibold leading-tight min-[360px]:text-4xl">
              {t("practice.title")}
            </h2>
            <p className="mt-4 max-w-2xl break-words text-white/80">{t("practice.description")}</p>
            <div className="mt-8 grid gap-3 min-[420px]:flex min-[420px]:flex-row">
              <Button variant="secondary" className="w-full bg-white text-slate-900 hover:bg-white/90 min-[420px]:w-auto" asChild>
                <a href="#practice-exam-types">
                  {t("practice.quickStart")}
                  <ArrowRight className="h-4 w-4" />
                </a>
              </Button>
              <Button variant="secondary" className="w-full bg-white/15 text-white hover:bg-white/20 min-[420px]:w-auto" asChild>
                <Link to="/results">{t("common.viewResults")}</Link>
              </Button>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            <PracticeFeature icon={Clock3} title={t("practice.features.timedTitle")} description={t("practice.features.timedDescription")} />
            <PracticeFeature icon={CheckCheck} title={t("practice.features.reviewTitle")} description={t("practice.features.reviewDescription")} />
            <PracticeFeature icon={BrainCircuit} title={t("practice.features.focusTitle")} description={t("practice.features.focusDescription")} />
          </div>
        </CardContent>
      </Card>

      <div id="practice-exam-types" className="flex scroll-mt-28 flex-col items-start gap-3 min-[420px]:flex-row min-[420px]:items-end min-[420px]:justify-between">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-[0.22em] text-primary/80 min-[360px]:text-sm min-[360px]:tracking-[0.3em]">
            {t("practice.listEyebrow")}
          </p>
          <h3 className="break-words font-display text-2xl font-semibold min-[360px]:text-3xl">{t("practice.listTitle")}</h3>
          <p className="mt-2 text-muted-foreground">{t("practice.listDescription")}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4 min-[360px]:gap-6">
        {localizedExamCatalog.map((exam) => (
          <ExamCategoryCard key={exam.slug} exam={exam} actionLabel={t("practice.startExam")} />
        ))}
      </div>
    </PageTransition>
  );
}
