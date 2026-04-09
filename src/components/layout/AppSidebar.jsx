import { Link, NavLink } from "react-router-dom";
import { GaugeCircle, Home, Medal, Sparkles } from "lucide-react";
import useLanguage from "@/hooks/useLanguage";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

function buildNavigationItems(t) {
  return [
    { label: t("common.dashboard"), href: "/dashboard", icon: Home },
    { label: t("common.practice"), href: "/practice", icon: GaugeCircle },
    { label: t("common.results"), href: "/results", icon: Medal },
  ];
}

export function SidebarNavigation({ onNavigate }) {
  const { t } = useLanguage();
  const navigationItems = buildNavigationItems(t);

  return (
    <div className="space-y-2">
      {navigationItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.href}
            to={item.href}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all duration-300",
                isActive
                  ? "bg-gradient-to-r from-sky-500 to-indigo-500 text-white shadow-lg shadow-primary/25"
                  : "text-muted-foreground hover:bg-white/60 hover:text-foreground dark:hover:bg-slate-900/60"
              )
            }
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        );
      })}
    </div>
  );
}

export default function AppSidebar() {
  const { t } = useLanguage();

  return (
    <aside className="hidden w-[280px] shrink-0 lg:block">
      <div className="glass-panel sticky top-4 flex h-[calc(100vh-2rem)] flex-col overflow-hidden rounded-[32px] p-6">
        <Link to="/dashboard" className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 via-indigo-500 to-purple-500 text-white shadow-glow">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-lg font-semibold">BilimScore</p>
            <p className="text-xs text-muted-foreground">{t("common.brandTagline")}</p>
          </div>
        </Link>

        <div className="mt-8 flex-1 overflow-y-auto pr-1">
          <Badge variant="secondary" className="mb-3">{t("common.workspace")}</Badge>
          <SidebarNavigation />
        </div>
      </div>
    </aside>
  );
}
