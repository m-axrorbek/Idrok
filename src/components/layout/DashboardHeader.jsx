import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, Home, LogOut, Menu, UserCircle2 } from "lucide-react";
import useAuth from "@/hooks/useAuth";
import useLanguage from "@/hooks/useLanguage";
import { getInitials } from "@/lib/utils";
import ProfileDialog from "@/components/layout/ProfileDialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import LanguageSwitcher from "@/components/shared/LanguageSwitcher";
import LogoutConfirmDialog from "@/components/shared/LogoutConfirmDialog";
import ThemeToggle from "@/components/shared/ThemeToggle";
import { SidebarNavigation } from "@/components/layout/AppSidebar";

export default function DashboardHeader() {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const { t } = useLanguage();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  const pageMeta = useMemo(() => {
    if (location.pathname.startsWith("/practice")) {
      return {
        title: t("practice.title"),
        subtitle: t("practice.headerSubtitle"),
      };
    }

    if (location.pathname.startsWith("/results")) {
      return {
        title: t("common.results"),
        subtitle: t("results.headerSubtitle"),
      };
    }

    return {
      title: t("common.dashboard"),
      subtitle: t("dashboard.headerSubtitle"),
    };
  }, [location.pathname, t]);

  const openProfileFromMenu = () => {
    setIsMenuOpen(false);
    setIsProfileOpen(true);
  };

  const requestLogout = () => {
    setIsMenuOpen(false);
    setIsProfileOpen(false);
    setIsLogoutConfirmOpen(true);
  };

  const confirmLogout = () => {
    setIsLogoutConfirmOpen(false);
    logout();
    navigate("/login", {
      replace: true,
      state: {
        clearLoginForm: Date.now(),
        from: "/dashboard",
      },
    });
  };

  return (
    <>
      <div className="glass-panel sticky top-2 z-30 mb-4 flex flex-col gap-3 rounded-[24px] px-3 py-3 min-[360px]:px-4 min-[420px]:top-4 min-[420px]:mb-6 min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between min-[420px]:rounded-[28px]">
        <div className="flex min-w-0 items-start gap-3 min-[420px]:items-center">
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger asChild className="lg:hidden">
              <Button variant="secondary" size="icon" className="h-10 w-10 shrink-0 rounded-2xl">
                <Menu className="h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[min(88vw,20rem)] rounded-r-[28px] p-5 min-[360px]:rounded-r-[32px]">
              <SheetHeader>
                <SheetTitle>Idrok</SheetTitle>
              </SheetHeader>
              <div className="mt-6">
                <SidebarNavigation onNavigate={() => setIsMenuOpen(false)} />
              </div>
              <div className="mt-6 space-y-3 min-[660px]:hidden">
                <p className="px-1 text-[10px] uppercase tracking-[0.22em] text-primary/75">{t("header.quickControls")}</p>
                <button
                  type="button"
                  onClick={openProfileFromMenu}
                  className="glass-chip flex w-full items-center justify-between rounded-[24px] px-4 py-3 text-left transition hover:bg-white/80 dark:hover:bg-slate-800/70"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar className="h-10 w-10 shrink-0">
                      <AvatarImage src={currentUser?.avatar} alt={currentUser?.name} />
                      <AvatarFallback>{getInitials(currentUser?.name)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{currentUser?.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{t("common.profile")}</p>
                    </div>
                  </div>
                  <UserCircle2 className="h-4 w-4 shrink-0 text-muted-foreground" />
                </button>
                <LanguageSwitcher showLabel />
                <ThemeToggle showLabel />
              </div>
            </SheetContent>
          </Sheet>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] uppercase tracking-[0.22em] text-primary/80 min-[360px]:text-xs min-[360px]:tracking-[0.28em]">{t("common.workspace")}</p>
            <h1 className="break-words font-display text-lg font-semibold leading-tight min-[360px]:text-xl">
              {pageMeta.title}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">{pageMeta.subtitle}</p>
          </div>
        </div>

        <div className="hidden flex-wrap items-center justify-end gap-2 self-end min-[420px]:self-auto min-[660px]:flex">
          <LanguageSwitcher />
          <ThemeToggle />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" className="min-w-0 gap-2 rounded-2xl px-2.5 min-[420px]:rounded-full min-[420px]:pl-2 min-[420px]:pr-3">
                <Avatar className="h-9 w-9 shrink-0">
                  <AvatarImage src={currentUser?.avatar} alt={currentUser?.name} />
                  <AvatarFallback>{getInitials(currentUser?.name)}</AvatarFallback>
                </Avatar>
                <div className="hidden min-w-0 text-left min-[520px]:block">
                  <p className="truncate text-sm font-semibold leading-none">{currentUser?.name}</p>
                </div>
                <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52 max-w-[calc(100vw-2rem)]">
              <DropdownMenuItem asChild>
                <Link to="/dashboard" className="flex w-full items-center gap-2">
                  <Home className="h-4 w-4" /> {t("common.dashboard")}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setIsProfileOpen(true)}>
                <UserCircle2 className="h-4 w-4 shrink-0" />
                <span>{t("common.profile")}</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={requestLogout}>
                <LogOut className="h-4 w-4" /> {t("common.logout")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <ProfileDialog open={isProfileOpen} onOpenChange={setIsProfileOpen} onRequestLogout={requestLogout} />
      <LogoutConfirmDialog open={isLogoutConfirmOpen} onOpenChange={setIsLogoutConfirmOpen} onConfirm={confirmLogout} />
    </>
  );
}
