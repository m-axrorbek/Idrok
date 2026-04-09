import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import useLanguage from "@/hooks/useLanguage";
import PageTransition from "@/components/shared/PageTransition";
import GradientBackdrop from "@/components/shared/GradientBackdrop";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function NotFoundPage() {
  const { t } = useLanguage();

  return (
    <PageTransition>
      <div className="relative min-h-screen overflow-hidden px-4 py-10">
        <GradientBackdrop />
        <div className="mx-auto flex min-h-[80vh] max-w-4xl items-center justify-center">
          <Card className="w-full max-w-2xl rounded-[36px] text-center">
            <CardContent className="p-10 sm:p-14">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-sky-500/15 to-purple-500/20 text-primary">
                <Compass className="h-7 w-7" />
              </div>
              <p className="mt-6 text-sm uppercase tracking-[0.3em] text-primary/80">404</p>
              <h1 className="mt-3 font-display text-4xl font-semibold">{t("notFound.title")}</h1>
              <p className="mt-4 text-muted-foreground">{t("notFound.description")}</p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Button asChild>
                  <Link to="/">{t("notFound.goHome")}</Link>
                </Button>
                <Button variant="secondary" asChild>
                  <Link to="/dashboard">{t("notFound.openDashboard")}</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageTransition>
  );
}