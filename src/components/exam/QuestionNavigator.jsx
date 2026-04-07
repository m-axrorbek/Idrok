import { cn } from "@/lib/utils";

export default function QuestionNavigator({ questions, answers, currentIndex, onSelect }) {
  return (
    <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
      {questions.map((question, index) => {
        const isAnswered = answers[question.id] !== undefined;
        const isCurrent = index === currentIndex;

        return (
          <button
            key={question.id}
            type="button"
            onClick={() => onSelect(index)}
            className={cn(
              "h-11 rounded-2xl border text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5",
              isCurrent && "border-primary bg-primary text-white shadow-lg shadow-primary/25",
              !isCurrent && isAnswered && "border-primary/30 bg-primary/10 text-primary",
              !isCurrent && !isAnswered && "border-white/30 bg-white/45 text-muted-foreground dark:border-white/10 dark:bg-slate-900/45"
            )}
          >
            {index + 1}
          </button>
        );
      })}
    </div>
  );
}
