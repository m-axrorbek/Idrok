import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Quote } from "lucide-react";
import useLanguage from "@/hooks/useLanguage";
import { Card, CardContent } from "@/components/ui/card";

export default function TestimonialsCarousel() {
  const { t } = useLanguage();
  const testimonials = t("landing.testimonials") ?? [];
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!testimonials.length) {
      return undefined;
    }

    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % testimonials.length);
    }, 4200);

    return () => window.clearInterval(interval);
  }, [testimonials]);

  if (!testimonials.length) {
    return null;
  }

  const activeTestimonial = testimonials[activeIndex];

  return (
    <div className="relative mx-auto max-w-3xl">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTestimonial.name}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -18 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="border-white/30 bg-white/70 text-center dark:bg-slate-950/45">
            <CardContent className="p-8 sm:p-10">
              <Quote className="mx-auto mb-6 h-8 w-8 text-primary" />
              <p className="text-xl font-medium leading-relaxed sm:text-2xl">{activeTestimonial.quote}</p>
              <p className="mt-6 text-sm font-semibold uppercase tracking-[0.28em] text-muted-foreground">
                {activeTestimonial.name}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>
      <div className="mt-5 flex justify-center gap-2">
        {testimonials.map((testimonial, index) => (
          <button
            key={testimonial.name}
            type="button"
            onClick={() => setActiveIndex(index)}
            className={`h-2.5 rounded-full transition-all ${index === activeIndex ? "w-8 bg-primary" : "w-2.5 bg-primary/30"}`}
            aria-label={t("landing.showStory", { index: index + 1 })}
          />
        ))}
      </div>
    </div>
  );
}
