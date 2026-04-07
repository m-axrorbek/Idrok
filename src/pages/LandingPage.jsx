import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, BrainCircuit, Sparkles, Trophy } from "lucide-react";
import { examCatalog } from "@/data/exams";
import { featureItems, landingStats } from "@/data/landing";
import useAuth from "@/hooks/useAuth";
import useLanguage from "@/hooks/useLanguage";
import LandingNavbar from "@/components/layout/LandingNavbar";
import SiteFooter from "@/components/layout/SiteFooter";
import PageTransition from "@/components/shared/PageTransition";
import GradientBackdrop from "@/components/shared/GradientBackdrop";
import SectionHeading from "@/components/shared/SectionHeading";
import FeatureCard from "@/components/shared/FeatureCard";
import ExamCategoryCard from "@/components/shared/ExamCategoryCard";
import AnimatedCounter from "@/components/shared/AnimatedCounter";
import TestimonialsCarousel from "@/components/shared/TestimonialsCarousel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function LandingPage() {
  const { currentUser } = useAuth();
  const { t } = useLanguage();
  const primaryHref = currentUser ? "/dashboard" : "/register";

  return (
    <PageTransition>
      <div className="relative overflow-hidden">
        <LandingNavbar />
        <section className="section-shell pb-24 pt-12 sm:pt-16">
          <GradientBackdrop />
          <div className="surface-grid absolute inset-0 opacity-30" />
          <div className="container relative grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <Badge className="mb-6">Interactive prep for Uzbekistan's top exams</Badge>
              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="font-display text-5xl font-semibold tracking-tight sm:text-6xl"
              >
                {t("landing.heroTitle")}
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08, duration: 0.5 }}
                className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground"
              >
                {t("landing.heroSubtitle")}
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.16, duration: 0.5 }}
                className="mt-8 flex flex-col gap-4 sm:flex-row"
              >
                <Button asChild size="lg">
                  <Link to={primaryHref}>
                    {currentUser ? "Open dashboard" : t("common.register")}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="secondary" size="lg" asChild>
                  {currentUser ? <a href="#exams">{t("landing.heroSecondary")}</a> : <Link to="/login">{t("common.login")}</Link>}
                </Button>
              </motion.div>
              <div className="mt-10 flex flex-wrap gap-3">
                {examCatalog.map((exam) => (
                  <Badge key={exam.slug} variant="secondary" className="px-4 py-2 text-sm">
                    {exam.name}
                  </Badge>
                ))}
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 0.12, duration: 0.6 }}
              className="relative"
            >
              <div className="absolute inset-0 rounded-[36px] bg-gradient-to-br from-sky-500/20 via-indigo-500/15 to-purple-500/20 blur-3xl" />
              <Card className="relative rounded-[36px] border-white/30 bg-white/72 p-3 dark:bg-slate-950/55">
                <CardContent className="grid gap-4 p-3 sm:p-4">
                  <div className="grid gap-4 sm:grid-cols-[1.1fr_0.9fr]">
                    <div className="rounded-[28px] bg-gradient-to-br from-sky-500 to-indigo-600 p-5 text-white shadow-glow">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-white/80">Today's readiness</p>
                        <Sparkles className="h-5 w-5" />
                      </div>
                      <p className="mt-8 font-display text-5xl font-semibold">86%</p>
                      <p className="mt-3 text-sm text-white/80">You're on track for a stronger mock this week.</p>
                    </div>
                    <div className="grid gap-4">
                      <div className="glass-panel rounded-[28px] p-5">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium">Recent growth</p>
                          <BadgeCheck className="h-5 w-5 text-emerald-500" />
                        </div>
                        <p className="mt-4 font-display text-3xl font-semibold">+18%</p>
                        <Progress value={72} className="mt-5" />
                      </div>
                      <div className="glass-panel rounded-[28px] p-5">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium">Progress insights</p>
                          <BrainCircuit className="h-5 w-5 text-primary" />
                        </div>
                        <p className="mt-4 text-sm text-muted-foreground">See your weak topics, track streaks, and stay focused on the next step.</p>
                      </div>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="glass-panel rounded-[28px] p-5">
                      <BrainCircuit className="h-5 w-5 text-primary" />
                      <p className="mt-4 font-display text-2xl font-semibold">10 min</p>
                      <p className="text-sm text-muted-foreground">Focused mock sessions</p>
                    </div>
                    <div className="glass-panel rounded-[28px] p-5">
                      <Trophy className="h-5 w-5 text-amber-500" />
                      <p className="mt-4 font-display text-2xl font-semibold">Live rank</p>
                      <p className="text-sm text-muted-foreground">Leaderboard motivation</p>
                    </div>
                    <div className="glass-panel rounded-[28px] p-5">
                      <Sparkles className="h-5 w-5 text-purple-500" />
                      <p className="mt-4 font-display text-2xl font-semibold">Smooth UX</p>
                      <p className="text-sm text-muted-foreground">Motion-first interactions</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </section>

        <section id="features" className="container py-24">
          <SectionHeading
            eyebrow="Why it feels sticky"
            title={t("landing.featureTitle")}
            description={t("landing.featureSubtitle")}
            align="center"
          />
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {featureItems.map((feature, index) => (
              <FeatureCard key={feature.title} feature={feature} index={index} />
            ))}
          </div>
        </section>

        <section id="exams" className="container py-24">
          <SectionHeading
            eyebrow="Exam tracks"
            title={t("landing.examsTitle")}
            description="Move between English proficiency, certification, and evidence-based reading practice without leaving the same polished flow."
          />
          <div className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {examCatalog.map((exam) => (
              <ExamCategoryCard
                key={exam.slug}
                exam={exam}
                to={currentUser ? `/exam/${exam.slug}` : "/register"}
                actionLabel={currentUser ? "Start simulation" : "Create account"}
              />
            ))}
          </div>
        </section>

        <section className="container py-24">
          <SectionHeading
            eyebrow="Visible momentum"
            title={t("landing.statsTitle")}
            description="Progress should feel alive. BilimScore turns scores, streaks, and study habits into a dashboard worth returning to."
            align="center"
          />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {landingStats.map((stat) => (
              <Card key={stat.label} className="rounded-[28px] border-white/30 bg-white/70 text-center dark:bg-slate-950/45">
                <CardContent className="p-8">
                  <p className="font-display text-4xl font-semibold text-gradient">
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                  </p>
                  <p className="mt-3 text-sm text-muted-foreground">{stat.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section id="testimonials" className="container py-24">
          <SectionHeading
            eyebrow="Loved by learners"
            title={t("landing.testimonialsTitle")}
            description="The experience stays light, motivating, and clear enough that students want to keep using it."
            align="center"
          />
          <div className="mt-14">
            <TestimonialsCarousel />
          </div>
        </section>

        <section className="container pb-24">
          <Card className="overflow-hidden rounded-[36px] border-white/30 bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-500 text-white">
            <CardContent className="flex flex-col gap-6 p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-white/75">Ready to begin?</p>
                <h3 className="mt-3 font-display text-3xl font-semibold">Build daily momentum with a dashboard that actually feels rewarding.</h3>
              </div>
              <Button variant="secondary" size="lg" className="bg-white text-slate-900 hover:bg-white/90" asChild>
                <Link to={primaryHref}>{currentUser ? "Open dashboard" : "Create account"}</Link>
              </Button>
            </CardContent>
          </Card>
        </section>

        <SiteFooter />
      </div>
    </PageTransition>
  );
}