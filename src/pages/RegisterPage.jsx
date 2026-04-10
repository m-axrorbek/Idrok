import { useMemo, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Sparkles, Upload } from "lucide-react";
import useAuth from "@/hooks/useAuth";
import useLanguage from "@/hooks/useLanguage";
import { getDefaultAvatarForName } from "@/utils/localStorage";
import PageTransition from "@/components/shared/PageTransition";
import GradientBackdrop from "@/components/shared/GradientBackdrop";
import ThemeToggle from "@/components/shared/ThemeToggle";
import LanguageSwitcher from "@/components/shared/LanguageSwitcher";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getInitials } from "@/lib/utils";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { currentUser, register } = useAuth();
  const { t } = useLanguage();
  const [formState, setFormState] = useState({ name: "", email: "", password: "", avatar: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const avatarPreview = useMemo(
    () => formState.avatar || getDefaultAvatarForName(formState.name || "BilimScore Student"),
    [formState.avatar, formState.name]
  );

  if (currentUser) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((current) => ({ ...current, [name]: value }));
  };

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      setFormState((current) => ({ ...current, avatar: "" }));
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError(t("auth.validImageError"));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      setFormState((current) => ({ ...current, avatar: result }));
      setError("");
    };
    reader.onerror = () => {
      setError(t("auth.imageLoadError"));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (formState.password.length < 6) {
      setError(t("auth.passwordTooShort"));
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");
      register(formState);
      navigate("/dashboard", { replace: true });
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
              <p className="font-display text-lg font-semibold">BilimScore</p>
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
              <CardTitle className="text-3xl">{t("auth.registerTitle")}</CardTitle>
              <CardDescription>{t("auth.registerSubtitle")}</CardDescription>
            </CardHeader>
            <CardContent className="p-6 pt-2 min-[360px]:p-8 min-[360px]:pt-2">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="rounded-[28px] border border-white/35 bg-white/55 p-4 dark:border-white/10 dark:bg-slate-900/45">
                  <div className="flex flex-col items-center gap-4 min-[420px]:flex-row">
                    <Avatar className="h-20 w-20 border-2 border-white/45 min-[420px]:h-24 min-[420px]:w-24">
                      <AvatarImage src={avatarPreview} alt={formState.name || t("auth.avatarPreview")} />
                      <AvatarFallback>{getInitials(formState.name || "BilimScore")}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1 text-center min-[420px]:text-left">
                      <p className="font-medium">{t("auth.avatarPreview")}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{t("auth.avatarAutoNote")}</p>
                    </div>
                    <Label htmlFor="avatar-upload" className="w-full min-[420px]:w-auto">
                      <div className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-primary/35 bg-primary/5 px-4 text-sm font-medium text-primary transition-all hover:bg-primary/10">
                        <Upload className="h-4 w-4" />
                        {t("auth.uploadImage")}
                      </div>
                    </Label>
                    <Input id="avatar-upload" type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="name">{t("auth.name")}</Label>
                  <Input id="name" name="name" value={formState.name} onChange={handleChange} placeholder={t("auth.namePlaceholder")} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">{t("auth.email")}</Label>
                  <Input id="email" name="email" type="email" value={formState.email} onChange={handleChange} placeholder={t("auth.emailPlaceholder")} required />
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
                      placeholder={t("auth.atLeastSix")}
                      className="pr-12"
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
                  {isSubmitting ? t("auth.creatingAccount") : t("auth.createAccount")}
                </Button>
              </form>
              <p className="mt-6 text-sm text-muted-foreground">
                {t("auth.haveAccount")} <Link to="/login" className="font-semibold text-primary">{t("common.login")}</Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageTransition>
  );
}
