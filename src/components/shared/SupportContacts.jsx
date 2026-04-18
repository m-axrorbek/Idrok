import { motion } from "framer-motion";
import { ArrowUpRight, PhoneCall, ShieldCheck, Sparkles } from "lucide-react";
import useLanguage from "@/hooks/useLanguage";
import { supportContacts } from "@/data/support";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export default function SupportContacts({ compact = false }) {
  const { t } = useLanguage();
  const isSingleContact = supportContacts.length === 1;

  return (
    <Card className="overflow-hidden rounded-[28px] border-white/30 bg-gradient-to-br from-sky-500/12 via-indigo-500/12 to-purple-500/12 min-[360px]:rounded-[36px]">
      <CardContent className="p-5 min-[360px]:p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <Badge variant="secondary" className="w-fit border-white/30 bg-white/60 px-3 py-1.5 dark:bg-slate-900/50">
              <Sparkles className="mr-2 h-3.5 w-3.5" />
              {t("support.badge")}
            </Badge>
            <h3 className="mt-4 font-display text-2xl font-semibold leading-tight min-[360px]:text-3xl">
              {t("support.title")}
            </h3>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground min-[360px]:text-base">
              {t("support.description")}
            </p>
            {!compact ? (
              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/60 px-4 py-2 text-sm text-muted-foreground dark:border-white/10 dark:bg-slate-900/50">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                {t("support.trusted")}
              </div>
            ) : null}
          </div>

          <div className={`grid w-full gap-3 ${isSingleContact ? "lg:max-w-[20rem] lg:grid-cols-1" : "lg:max-w-[40rem] lg:grid-cols-2"}`}>
            {supportContacts.map((contact, index) => (
              <motion.div
                key={contact.id}
                whileHover={{ y: -4, scale: 1.01 }}
                transition={{ type: "spring", stiffness: 260, damping: 18, delay: index * 0.04 }}
                className="group relative overflow-hidden rounded-[24px] border border-white/35 bg-white/70 p-4 shadow-soft transition-all duration-300 hover:shadow-glow dark:border-white/10 dark:bg-slate-950/55 min-[360px]:p-5"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-sky-500/10 via-indigo-500/10 to-purple-500/10 opacity-80 transition-opacity duration-300 group-hover:opacity-100" />
                <div className="relative space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-lg shadow-primary/20">
                        <PhoneCall className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-primary/80">
                          {contact.label}
                        </p>
                      </div>
                    </div>
                    <a
                      href={contact.href}
                      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 text-xs font-semibold text-primary transition-all duration-300 hover:bg-primary hover:text-white"
                    >
                      <PhoneCall className="h-3.5 w-3.5" />
                      {t("support.call")}
                    </a>
                  </div>

                  <a href={contact.href} className="inline-flex max-w-full items-center gap-2 text-foreground">
                    <span className="truncate whitespace-nowrap font-display text-[1.35rem] font-semibold leading-none tracking-tight tabular-nums min-[360px]:text-[1.55rem] sm:text-2xl">
                      {contact.number}
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-primary" />
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
