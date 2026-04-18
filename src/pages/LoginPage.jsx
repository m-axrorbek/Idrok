import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useRef } from "react";
import { Eye, EyeOff, Sparkles } from "lucide-react";
import useAuth from "@/hooks/useAuth";
import useLanguage from "@/hooks/useLanguage";
import PageTransition from "@/components/shared/PageTransition";
import GradientBackdrop from "@/components/shared/GradientBackdrop";
import ThemeToggle from "@/components/shared/ThemeToggle";
import LanguageSwitcher from "@/components/shared/LanguageSwitcher";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, login } = useAuth();
  const { t } = useLanguage();
  const [formState, setFormState] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const formRef = useRef(null);

  useEffect(() => {
    if (!location.state?.clearLoginForm) {
      return undefined;
    }

    const clearLoginInputs = () => {
      setFormState({ email: "", password: "" });
      setError("");
      setIsSubmitting(false);
      setIsPasswordVisible(false);

      if (formRef.current) {
        formRef.current.reset();
        formRef.current.elements.email && (formRef.current.elements.email.value = "");
        formRef.current.elements.password && (formRef.current.elements.password.value = "");
      }
    };

    clearLoginInputs();
    const timeoutId = window.setTimeout(clearLoginInputs, 50);
    return () => window.clearTimeout(timeoutId);
  }, [location.state?.clearLoginForm]);

  if (currentUser) {
    return <Navigate to="/dashboard" replace />;
  }

  const from = location.state?.from ?? "/dashboard";

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setIsSubmitting(true);
      setError("");
      login(formState);
      navigate(from, { replace: true });
    } catch (submissionError) {
      setError(submissionError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <div className="relative min-h-screen overflow-hidden px-4 py-6">
        <GradientBackdrop />
        <div className="mx-auto flex max-w-5xl items-start justify-between gap-4">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 via-indigo-500 to-purple-500 text-white shadow-glow">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-lg font-semibold">Idrok</p>
              <p className="text-xs text-muted-foreground">{t("auth.studentPlatform")}</p>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>

        <div className="mx-auto mt-12 flex max-w-xl justify-center">
          <Card className="w-full rounded-[32px] border-white/30 bg-white/72 dark:bg-slate-950/55">
            <CardHeader className="p-6 pb-4 min-[360px]:p-8 min-[360px]:pb-4">
              <CardTitle className="text-3xl">{t("auth.loginTitle")}</CardTitle>
              <CardDescription>{t("auth.loginSubtitle")}</CardDescription>
            </CardHeader>
            <CardContent className="p-6 pt-2 min-[360px]:p-8 min-[360px]:pt-2">
              <form ref={formRef} onSubmit={handleSubmit} className="space-y-5" autoComplete="off">
                <div className="space-y-2">
                  <Label htmlFor="email">{t("auth.email")}</Label>
                  <Input id="email" name="email" type="email" value={formState.email} onChange={handleChange} placeholder={t("auth.emailPlaceholder")} autoComplete="off" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">{t("auth.password")}</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      name="password"
                      type={isPasswordVisible ? "text" : "password"}
                      value={formState.password}
                      onChange={handleChange}
                      placeholder={t("auth.enterPassword")}
                      className="pr-12"
                      autoComplete="new-password"
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-2 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full text-muted-foreground transition-colors hover:-translate-y-1/2 hover:bg-white/40 hover:text-foreground active:scale-100 dark:hover:bg-slate-800/70"
                      aria-label={isPasswordVisible ? t("auth.hidePassword") : t("auth.showPassword")}
                      onClick={() => setIsPasswordVisible((current) => !current)}
                    >
                      {isPasswordVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
                {error ? <p className="text-sm text-destructive">{error}</p> : null}
                <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? t("auth.signingIn") : t("common.login")}
                </Button>
              </form>
              <p className="mt-6 text-sm text-muted-foreground">
                {t("auth.noAccount")} <Link to="/register" className="font-semibold text-primary">{t("common.register")}</Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageTransition>
  );
}
