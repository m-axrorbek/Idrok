export default function SectionHeading({ eyebrow, title, description, align = "left" }) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow ? <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-primary/80">{eyebrow}</p> : null}
      <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
      {description ? <p className="mt-4 text-base text-muted-foreground sm:text-lg">{description}</p> : null}
    </div>
  );
}
