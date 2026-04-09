import { Link } from "react-router-dom";
import { BarChart3, BrainCircuit, GraduationCap, Menu, Sparkles } from "lucide-react";
import useAuth from "@/hooks/useAuth";
import useLanguage from "@/hooks/useLanguage";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import ThemeToggle from "@/components/shared/ThemeToggle";
import LanguageSwitcher from "@/components/shared/LanguageSwitcher";

function buildNavItems(t) {
  return [
    { label: t("common.features"), href: "#features" },
    { label: t("common.exams"), href: "#exams" },
    { label: t("common.stories"), href: "#testimonials" },
  ];
}

function Logo() {
  const { t } = useLanguage();

  return (
    <Link to="/" className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 via-indigo-500 to-purple-500 text-white shadow-glow">
        <Sparkles className="h-5 w-5" />
      </div>
      <div>
        <p className="font-display text-lg font-semibold">BilimScore</p>
        <p className="text-xs text-muted-foreground">{t("landing.mvpTagline")}</p>
      </div>
    </Link>
  );
}

export default function LandingNavbar() {
  const { currentUser } = useAuth();
  const { t } = useLanguage();
  const navItems = buildNavItems(t);

  return (
    <header className="sticky top-0 z-40 border-b border-white/20 bg-white/55 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/45">
      <div className="container flex h-20 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-8 lg:flex">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} className="text-sm font-medium text-muted-foreground transition hover:text-foreground">
              {item.label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <LanguageSwitcher />
          <ThemeToggle />
          {currentUser ? (
            <Button asChild>
              <Link to="/dashboard">{t("landing.heroPrimary")}</Link>
            </Button>
          ) : (
            <>
              <Button variant="ghost" asChild>
                <Link to="/login">{t("common.login")}</Link>
              </Button>
              <Button asChild>
                <Link to="/register">{t("common.register")}</Link>
              </Button>
            </>
          )}
        </div>
        <Sheet>
          <SheetTrigger asChild className="lg:hidden">
            <Button variant="secondary" size="icon">
              <Menu className="h-4 w-4" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[90vw] rounded-l-[32px]">
            <SheetHeader>
              <SheetTitle>BilimScore</SheetTitle>
            </SheetHeader>
            <div className="mt-8 flex flex-col gap-3">
              {navItems.map((item) => (
                <a key={item.href} href={item.href} className="glass-chip rounded-2xl px-4 py-3 text-sm font-medium">
                  {item.label}
                </a>
              ))}
            </div>
            <div className="mt-6 flex items-center gap-3">
              <ThemeToggle />
              <LanguageSwitcher />
            </div>
            <div className="mt-8 grid gap-3">
              {currentUser ? (
                <Button asChild>
                  <Link to="/dashboard">{t("landing.heroPrimary")}</Link>
                </Button>
              ) : (
                <>
                  <Button asChild>
                    <Link to="/register">{t("common.register")}</Link>
                  </Button>
                  <Button variant="secondary" asChild>
                    <Link to="/login">{t("common.login")}</Link>
                  </Button>
                </>
              )}
            </div>
            <div className="mt-10 grid grid-cols-3 gap-3 text-center text-xs text-muted-foreground">
              <div className="glass-chip rounded-2xl p-3"><GraduationCap className="mx-auto mb-2 h-4 w-4" />{t("landing.students")}</div>
              <div className="glass-chip rounded-2xl p-3"><BarChart3 className="mx-auto mb-2 h-4 w-4" />{t("landing.insights")}</div>
              <div className="glass-chip rounded-2xl p-3"><BrainCircuit className="mx-auto mb-2 h-4 w-4" />{t("landing.focus")}</div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
