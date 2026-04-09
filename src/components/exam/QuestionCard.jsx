import { motion } from "framer-motion";
import useLanguage from "@/hooks/useLanguage";
import { Badge } from "@/components/ui/badge";
import { cn, getDifficultyTranslationKey } from "@/lib/utils";

export default function QuestionCard({ question, selectedAnswer, onSelect }) {
  const { t } = useLanguage();

  return (
    <motion.div
      key={question.id}
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <div>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <p className="text-xs uppercase tracking-[0.3em] text-primary/80">{question.topic}</p>
          <Badge variant="secondary">{t(getDifficultyTranslationKey(question.difficulty))}</Badge>
        </div>
        <h3 className="font-display text-2xl font-semibold leading-tight">{question.question}</h3>
      </div>
      <div className="grid gap-3">
        {question.options.map((option, index) => {
          const optionId = option.id;
          const optionText = option.text;
          const isSelected = selectedAnswer === optionId;

          return (
            <button
              key={optionId}
              type="button"
              onClick={() => onSelect(optionId)}
              className={cn(
                "rounded-[24px] border p-4 text-left text-sm font-medium transition-all duration-300 hover:-translate-y-0.5",
                isSelected
                  ? "border-primary bg-gradient-to-r from-sky-500 to-indigo-500 text-white shadow-lg shadow-primary/25"
                  : "border-white/30 bg-white/50 hover:border-primary/30 hover:bg-white/75 dark:border-white/10 dark:bg-slate-900/45 dark:hover:bg-slate-900/70"
              )}
            >
              <span className="mr-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/10 text-xs font-semibold uppercase text-current dark:bg-white/10">
                {optionId || String.fromCharCode(65 + index)}
              </span>
              {optionText}
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
