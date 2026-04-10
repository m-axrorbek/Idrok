import { useEffect, useMemo, useState } from "react";
import { BarChart3, ImageOff, LogOut, Mail, Save, ShieldCheck, Trophy, Upload, UserCircle2 } from "lucide-react";
import useAuth from "@/hooks/useAuth";
import useExam from "@/hooks/useExam";
import useLanguage from "@/hooks/useLanguage";
import { getLocalizedExamBySlug } from "@/data/exams";
import { getDefaultAvatarForName } from "@/utils/localStorage";
import { getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function MetricChip({ label, value, icon: Icon }) {
  return (
    <div className="rounded-[22px] border border-white/35 bg-white/70 p-4 dark:border-white/10 dark:bg-slate-900/65">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/15 to-indigo-500/20 text-primary">
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <p className="mt-4 font-display text-3xl font-semibold leading-none">{value}</p>
    </div>
  );
}

export default function ProfileDialog({ open, onOpenChange, onRequestLogout }) {
  const { currentUser, updateProfile } = useAuth();
  const { userResults } = useExam();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState("overview");
  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    avatar: "",
    avatarMode: "generated",
  });
  const [securityForm, setSecurityForm] = useState({ password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  useEffect(() => {
    if (!open || !currentUser) {
      return;
    }

    setProfileForm({
      name: currentUser.name ?? "",
      email: currentUser.email ?? "",
      avatar: currentUser.avatarSource === "uploaded" ? currentUser.avatar : "",
      avatarMode: currentUser.avatarSource === "uploaded" ? "uploaded" : "generated",
    });
    setSecurityForm({ password: "", confirmPassword: "" });
    setActiveTab("overview");
    setError("");
    setSuccess("");
  }, [currentUser, open]);

  const avatarPreview = useMemo(() => {
    if (profileForm.avatarMode === "uploaded" && profileForm.avatar) {
      return profileForm.avatar;
    }

    return getDefaultAvatarForName(profileForm.name || currentUser?.name || "BilimScore Student");
  }, [currentUser?.name, profileForm.avatar, profileForm.avatarMode, profileForm.name]);

  if (!currentUser) {
    return null;
  }

  const totalTests = userResults.length;
  const bestScore = totalTests ? Math.max(...userResults.map((result) => result.percentage)) : 0;
  const averageScore = totalTests
    ? Math.round(userResults.reduce((total, result) => total + result.percentage, 0) / totalTests)
    : 0;
  const latestCategory = getLocalizedExamBySlug(userResults[0]?.category, t)?.name ?? t("profile.noExamsYet");

  const handleProfileFieldChange = (event) => {
    const { name, value } = event.target;
    setProfileForm((current) => ({ ...current, [name]: value }));
  };

  const handlePasswordFieldChange = (event) => {
    const { name, value } = event.target;
    setSecurityForm((current) => ({ ...current, [name]: value }));
  };

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError(t("profile.validImageError"));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      setProfileForm((current) => ({
        ...current,
        avatar: result,
        avatarMode: result ? "uploaded" : "generated",
      }));
      setError("");
      setSuccess("");
    };
    reader.onerror = () => {
      setError(t("profile.imageLoadError"));
    };
    reader.readAsDataURL(file);
  };

  const handleResetAvatar = () => {
    setProfileForm((current) => ({
      ...current,
      avatar: "",
      avatarMode: "generated",
    }));
    setSuccess("");
  };

  const handleProfileSubmit = (event) => {
    event.preventDefault();

    if (!profileForm.name.trim() || !profileForm.email.trim()) {
      setError(t("profile.nameEmailRequired"));
      return;
    }

    try {
      setIsSavingProfile(true);
      const updatedUser = updateProfile({
        name: profileForm.name,
        email: profileForm.email,
        avatar: profileForm.avatarMode === "uploaded" ? profileForm.avatar : "",
      });
      setProfileForm({
        name: updatedUser.name,
        email: updatedUser.email,
        avatar: updatedUser.avatarSource === "uploaded" ? updatedUser.avatar : "",
        avatarMode: updatedUser.avatarSource === "uploaded" ? "uploaded" : "generated",
      });
      setError("");
      setSuccess(t("profile.profileUpdated"));
      setActiveTab("overview");
    } catch (submissionError) {
      setError(submissionError.message);
      setSuccess("");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordSubmit = (event) => {
    event.preventDefault();

    if (securityForm.password.length < 6) {
      setError(t("errors.passwordMinLength"));
      return;
    }

    if (securityForm.password !== securityForm.confirmPassword) {
      setError(t("profile.passwordsMismatch"));
      return;
    }

    try {
      setIsSavingPassword(true);
      updateProfile({ password: securityForm.password });
      setSecurityForm({ password: "", confirmPassword: "" });
      setError("");
      setSuccess(t("profile.passwordUpdated"));
    } catch (submissionError) {
      setError(submissionError.message);
      setSuccess("");
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handleLogout = () => {
    onOpenChange(false);
    onRequestLogout?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100vh-1rem)] overflow-y-auto overscroll-contain max-sm:w-[calc(100%-1rem)] sm:max-h-[90vh] sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{t("profile.title")}</DialogTitle>
          <DialogDescription>{t("profile.description")}</DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="overview">{t("profile.overview")}</TabsTrigger>
            <TabsTrigger value="profile">{t("profile.profile")}</TabsTrigger>
            <TabsTrigger value="security">{t("profile.security")}</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="rounded-[28px] border border-white/35 bg-white/72 p-5 dark:border-white/10 dark:bg-slate-900/65">
              <div className="flex flex-col gap-4 min-[520px]:flex-row min-[520px]:items-center">
                <Avatar className="h-20 w-20 border-2 border-white/45">
                  <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
                  <AvatarFallback>{getInitials(currentUser.name)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-2xl font-semibold">{currentUser.name}</h3>
                    <Badge variant="secondary">{t("common.student")}</Badge>
                  </div>
                  <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    <span className="break-all">{currentUser.email}</span>
                  </p>
                  <p className="mt-3 text-sm text-muted-foreground">
                    {t("profile.latestFocus")}: <span className="font-medium text-foreground">{latestCategory}</span>
                  </p>
                </div>
                <Button variant="secondary" onClick={() => setActiveTab("profile")}>
                  <UserCircle2 className="h-4 w-4" />
                  {t("profile.editProfile")}
                </Button>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <MetricChip label={t("profile.testsCompleted")} value={totalTests} icon={BarChart3} />
              <MetricChip label={t("profile.bestScore")} value={`${bestScore}%`} icon={Trophy} />
              <MetricChip label={t("profile.averageScore")} value={`${averageScore}%`} icon={ShieldCheck} />
            </div>
          </TabsContent>

          <TabsContent value="profile">
            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="rounded-[28px] border border-white/35 bg-white/72 p-5 dark:border-white/10 dark:bg-slate-900/65">
                <div className="flex flex-col gap-4 min-[520px]:flex-row min-[520px]:items-center">
                  <Avatar className="h-24 w-24 border-2 border-white/45">
                    <AvatarImage src={avatarPreview} alt={profileForm.name || t("profile.avatarPreview")} />
                    <AvatarFallback>{getInitials(profileForm.name || currentUser.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{t("profile.avatarPreview")}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{t("profile.avatarUploadNote")}</p>
                  </div>
                  <div className="flex w-full flex-col gap-2 min-[520px]:w-auto">
                    <Label htmlFor="profile-avatar-upload" className="w-full min-[520px]:w-auto">
                      <div className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-primary/35 bg-primary/5 px-4 text-sm font-medium text-primary transition-all hover:bg-primary/10">
                        <Upload className="h-4 w-4" />
                        {t("profile.uploadAvatar")}
                      </div>
                    </Label>
                    <Input id="profile-avatar-upload" type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                    <Button type="button" variant="secondary" onClick={handleResetAvatar}>
                      <ImageOff className="h-4 w-4" />
                      {t("profile.useGeneratedAvatar")}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="profile-name">{t("profile.fullName")}</Label>
                  <Input id="profile-name" name="name" value={profileForm.name} onChange={handleProfileFieldChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="profile-email">{t("auth.email")}</Label>
                  <Input id="profile-email" name="email" type="email" value={profileForm.email} onChange={handleProfileFieldChange} required />
                </div>
              </div>

              <div className="flex flex-col gap-3 min-[520px]:flex-row min-[520px]:items-center min-[520px]:justify-between">
                <div className="min-h-5 text-sm">
                  {error ? <p className="text-destructive">{error}</p> : null}
                  {!error && success ? <p className="text-emerald-600 dark:text-emerald-400">{success}</p> : null}
                </div>
                <Button type="submit" disabled={isSavingProfile}>
                  <Save className="h-4 w-4" />
                  {isSavingProfile ? t("profile.saving") : t("profile.saveChanges")}
                </Button>
              </div>
            </form>
          </TabsContent>

          <TabsContent value="security">
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div className="rounded-[28px] border border-white/35 bg-white/72 p-5 dark:border-white/10 dark:bg-slate-900/65">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/15 to-sky-500/20 text-emerald-600 dark:text-emerald-400">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium">{t("profile.securityControls")}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{t("profile.securityDescription")}</p>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="profile-password">{t("profile.newPassword")}</Label>
                  <Input
                    id="profile-password"
                    name="password"
                    type="password"
                    value={securityForm.password}
                    onChange={handlePasswordFieldChange}
                    placeholder={t("auth.atLeastSix")}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="profile-password-confirm">{t("profile.confirmPassword")}</Label>
                  <Input
                    id="profile-password-confirm"
                    name="confirmPassword"
                    type="password"
                    value={securityForm.confirmPassword}
                    onChange={handlePasswordFieldChange}
                    placeholder={t("profile.repeatPassword")}
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-3 min-[520px]:flex-row min-[520px]:items-center min-[520px]:justify-between">
                <div className="min-h-5 text-sm">
                  {error ? <p className="text-destructive">{error}</p> : null}
                  {!error && success ? <p className="text-emerald-600 dark:text-emerald-400">{success}</p> : null}
                </div>
                <div className="flex flex-col gap-2 min-[520px]:flex-row">
                  <Button type="button" variant="secondary" onClick={handleLogout}>
                    <LogOut className="h-4 w-4" />
                    {t("common.logout")}
                  </Button>
                  <Button type="submit" disabled={isSavingPassword}>
                    <ShieldCheck className="h-4 w-4" />
                    {isSavingPassword ? t("profile.updating") : t("profile.updatePassword")}
                  </Button>
                </div>
              </div>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
