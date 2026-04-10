import useLanguage from "@/hooks/useLanguage";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function LogoutConfirmDialog({ open, onOpenChange, onConfirm }) {
  const { t } = useLanguage();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("common.logoutConfirmTitle")}</DialogTitle>
          <DialogDescription>{t("common.logoutConfirmDescription")}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            {t("common.no")}
          </Button>
          <Button type="button" variant="destructive" onClick={onConfirm}>
            {t("common.yes")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
