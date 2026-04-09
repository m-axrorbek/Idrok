import useLanguage from "@/hooks/useLanguage";
import { formatDuration } from "@/lib/utils";

export default function TimerRing({ totalSeconds, remainingSeconds }) {
  const { t } = useLanguage();
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const progress = remainingSeconds / totalSeconds;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="relative flex h-36 w-36 items-center justify-center rounded-full bg-white/35 dark:bg-slate-900/45">
      <svg className="absolute h-full w-full" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={radius} fill="transparent" stroke="rgba(148,163,184,0.18)" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="transparent"
          stroke="url(#timer-gradient)"
          strokeWidth="10"
          className="ring-progress"
          style={{ strokeDasharray: circumference, strokeDashoffset }}
        />
        <defs>
          <linearGradient id="timer-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="50%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>
      </svg>
      <div className="relative text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">{t("exam.timer")}</p>
        <p className="mt-2 font-display text-2xl font-semibold">{formatDuration(remainingSeconds)}</p>
      </div>
    </div>
  );
}