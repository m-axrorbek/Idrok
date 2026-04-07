import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function FeatureCard({ feature, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ delay: index * 0.08, duration: 0.45 }}
    >
      <Card className="h-full border-white/30 bg-white/65 transition-all duration-300 hover:-translate-y-2 hover:shadow-glow dark:bg-slate-950/45">
        <CardHeader>
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/20 to-purple-500/25 text-primary">
            <ArrowRight className="h-5 w-5" />
          </div>
          <CardTitle>{feature.title}</CardTitle>
          <CardDescription>{feature.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-2 rounded-full bg-gradient-to-r from-sky-500/40 via-indigo-500/50 to-purple-500/40" />
        </CardContent>
      </Card>
    </motion.div>
  );
}
