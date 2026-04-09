import { MoonStar, SunMedium } from "lucide-react";
import { cn } from "@/lib/utils";
import useLanguage from "@/hooks/useLanguage";
import useTheme from "@/hooks/useTheme";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export default function ThemeToggle({ showLabel = false, className = "" }) {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const label = theme === "dark" ? t("common.darkMode") : t("common.lightMode");
  const nextLabel = theme === "dark" ? t("common.lightMode") : t("common.darkMode");

  if (showLabel) {
    return (
      <Button
        variant="secondary"
        className={cn("w-full justify-between rounded-2xl px-4", className)}
        onClick={toggleTheme}
        aria-label={t("common.darkMode")}
      >
        {theme === "dark" ? <SunMedium className="h-4 w-4" /> : <MoonStar className="h-4 w-4" />}
        <span className="text-sm font-medium">{label}</span>
      </Button>
    );
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="secondary" size="icon" className={className} onClick={toggleTheme} aria-label={t("common.darkMode")}>
            {theme === "dark" ? <SunMedium className="h-4 w-4" /> : <MoonStar className="h-4 w-4" />}
          </Button>
        </TooltipTrigger>
        <TooltipContent>{nextLabel}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}