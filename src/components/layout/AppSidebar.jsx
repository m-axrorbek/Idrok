import { Link, NavLink } from "react-router-dom";
import { GaugeCircle, Home, Medal, Sparkles } from "lucide-react";
import { examCatalog } from "@/data/exams";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navigationItems = [
  { label: "Dashboard", href: "/dashboard", icon: Home },
  { label: "Results", href: "/results", icon: Medal },
  { label: "Practice", href: `/exam/${examCatalog[1].slug}`, icon: GaugeCircle },
];

export function SidebarNavigation({ onNavigate }) {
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
  const practiceExam = examCatalog[0];

  return (
    <aside className="hidden w-[280px] shrink-0 self-start lg:sticky lg:top-4 lg:block">
      <div className="glass-panel flex h-[calc(100vh-2rem)] flex-col overflow-hidden rounded-[32px] p-6">
        <Link to="/dashboard" className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 via-indigo-500 to-purple-500 text-white shadow-glow">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-lg font-semibold">BilimScore</p>
            <p className="text-xs text-muted-foreground">Premium prep flow</p>
          </div>
        </Link>

        <div className="mt-8 flex-1 overflow-y-auto pr-1">
          <Badge variant="secondary" className="mb-3">Student workspace</Badge>
          <SidebarNavigation />
        </div>

        <div className="mt-6 rounded-[28px] bg-gradient-to-br from-sky-500/15 via-indigo-500/15 to-purple-500/15 p-5">
          <p className="font-display text-lg font-semibold">Stay in flow</p>
          <p className="mt-2 text-sm text-muted-foreground">
            A single focused simulation can lift both confidence and score prediction.
          </p>
          <Button asChild className="mt-4 w-full">
            <Link to={`/exam/${practiceExam.slug}`}>Start {practiceExam.name}</Link>
          </Button>
        </div>
      </div>
    </aside>
  );
}