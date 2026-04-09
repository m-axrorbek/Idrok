import { ArrowRight, Clock3, Sparkle } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import useLanguage from "@/hooks/useLanguage";
import { localizeExam } from "@/data/exams";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ExamCategoryCard({ exam, actionLabel, to = `/exam/${exam.slug}` }) {
  const { t } = useLanguage();
  const localizedExam = localizeExam(exam, t);

  return (
    <motion.div whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 260, damping: 18 }}>
      <Card className={`h-full overflow-hidden bg-gradient-to-br ${localizedExam.accent}`}>
        <CardHeader className="relative p-5 pb-4 min-[360px]:p-6 min-[360px]:pb-4">
          <div className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/55 text-primary dark:bg-slate-900/55 min-[360px]:right-6 min-[360px]:top-6 min-[360px]:h-12 min-[360px]:w-12 min-[360px]:rounded-2xl">
            <Sparkle className="h-5 w-5" />
          </div>
          <Badge variant="secondary" className="w-fit">{localizedExam.level}</Badge>
          <CardTitle className="pr-12 text-lg leading-tight min-[360px]:pr-14 min-[360px]:text-xl">{localizedExam.name}</CardTitle>
          <CardDescription>{localizedExam.subtitle}</CardDescription>
        </CardHeader>
        <CardContent className="p-5 pt-0 min-[360px]:p-6 min-[360px]:pt-0">
          <p className="mb-4 text-sm text-muted-foreground">{localizedExam.description}</p>
          <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <Clock3 className="h-4 w-4 shrink-0 text-primary" />
            <span>{t("common.minutesSimulation", { value: localizedExam.duration })}</span>
          </div>
          <Button asChild className="w-full justify-between whitespace-normal text-left">
            <Link to={to} className="flex w-full items-center justify-between gap-3">
              <span>{actionLabel || t("common.startExam")}</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}
