import { Check, Languages } from "lucide-react";
import { cn } from "@/lib/utils";
import useLanguage from "@/hooks/useLanguage";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function LanguageSwitcher({ showLabel = false, className = "" }) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="secondary"
          size={showLabel ? "default" : "icon"}
          className={cn(showLabel ? "w-full justify-between rounded-2xl px-4" : "", className)}
          aria-label={t("common.language")}
        >
          <Languages className="h-4 w-4" />
          {showLabel ? <span className="text-sm font-medium">{language === "uz" ? "O'zbekcha" : "English"}</span> : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuItem onClick={() => setLanguage("en")}>
          English
          {language === "en" && <Check className="ml-auto h-4 w-4" />}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLanguage("uz")}>
          O'zbekcha
          {language === "uz" && <Check className="ml-auto h-4 w-4" />}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}