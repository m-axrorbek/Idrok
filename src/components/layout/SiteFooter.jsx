import SupportContacts from "@/components/shared/SupportContacts";

export default function SiteFooter() {
  return (
    <footer className="border-t border-white/20 bg-white/50 py-10 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/45 sm:py-12">
      <div className="container space-y-8">
        <SupportContacts compact />
        <div className="flex flex-col gap-4 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-display text-base font-semibold text-foreground">BilimScore</p>
            <p>Modern exam preparation for Milliy Sertifikat, IELTS, CEFR, and SAT learners.</p>
          </div>
          <p>Built as a polished MVP with local-first auth, results, and analytics.</p>
        </div>
      </div>
    </footer>
  );
}