import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }) {
  return <div className={cn("animate-pulse rounded-2xl bg-white/60 dark:bg-slate-900/60", className)} {...props} />;
}

export { Skeleton };
