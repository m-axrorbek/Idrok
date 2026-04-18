import { memo, useEffect, useMemo, useState } from "react";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";
import useTheme from "@/hooks/useTheme";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend, Filler);

function PerformanceChart({ title, labels, values, variant = "line", palette = "default" }) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [isCompact, setIsCompact] = useState(() => (typeof window !== "undefined" ? window.innerWidth < 420 : false));

  useEffect(() => {
    if (typeof window === "undefined") {
      return undefined;
    }

    const mediaQuery = window.matchMedia("(max-width: 420px)");
    const handleChange = (event) => setIsCompact(event.matches);
    setIsCompact(mediaQuery.matches);

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }

    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  const chartPalette = useMemo(
    () => palette === "results"
      ? {
          stroke: "rgba(16, 185, 129, 1)",
          fill: "rgba(16, 185, 129, 0.18)",
          solid: "rgba(16, 185, 129, 0.88)",
          point: "rgba(249, 115, 22, 1)",
        }
      : {
          stroke: "rgba(37, 99, 235, 1)",
          fill: "rgba(37, 99, 235, 0.18)",
          solid: "rgba(59, 130, 246, 0.88)",
          point: "rgba(99, 102, 241, 1)",
        },
    [palette]
  );

  const data = useMemo(
    () => ({
      labels,
      datasets: [
        {
          label: title,
          data: values,
          borderColor: chartPalette.stroke,
          backgroundColor: variant === "line" ? chartPalette.fill : chartPalette.solid,
          fill: variant === "line",
          tension: 0.35,
          borderRadius: 16,
          borderWidth: isCompact ? 2.5 : 3,
          pointRadius: variant === "line" ? (isCompact ? 3 : 4) : 0,
          pointHoverRadius: variant === "line" ? (isCompact ? 4 : 6) : 0,
          pointBackgroundColor: chartPalette.point,
          pointBorderColor: isDark ? "rgba(15, 23, 42, 1)" : "rgba(255, 255, 255, 1)",
          pointBorderWidth: isCompact ? 1.5 : 2,
        },
      ],
    }),
    [chartPalette, isCompact, isDark, labels, title, values, variant]
  );

  const options = useMemo(
    () => ({
      maintainAspectRatio: false,
      interaction: {
        intersect: false,
        mode: "index",
      },
      layout: {
        padding: {
          top: isCompact ? 10 : 14,
          right: isCompact ? 2 : 8,
          left: 0,
          bottom: 0,
        },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: isDark ? "rgba(15, 23, 42, 0.96)" : "rgba(255, 255, 255, 0.96)",
          titleColor: isDark ? "rgba(248, 250, 252, 1)" : "rgba(15, 23, 42, 1)",
          bodyColor: isDark ? "rgba(226, 232, 240, 1)" : "rgba(51, 65, 85, 1)",
          borderColor: isDark ? "rgba(148, 163, 184, 0.22)" : "rgba(148, 163, 184, 0.28)",
          borderWidth: 1,
          displayColors: false,
          padding: 10,
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            color: isDark ? "rgba(226, 232, 240, 0.82)" : "rgba(71, 85, 105, 0.9)",
            autoSkip: true,
            maxRotation: 0,
            minRotation: 0,
            padding: 6,
            font: { size: isCompact ? 9 : 10 },
          },
        },
        y: {
          beginAtZero: true,
          max: 100,
          grace: isCompact ? 8 : 12,
          ticks: {
            color: isDark ? "rgba(226, 232, 240, 0.82)" : "rgba(71, 85, 105, 0.9)",
            maxTicksLimit: isCompact ? 3 : 4,
            padding: 8,
            font: { size: isCompact ? 9 : 10 },
          },
          grid: { color: isDark ? "rgba(148, 163, 184, 0.16)" : "rgba(148, 163, 184, 0.2)" },
        },
      },
    }),
    [isCompact, isDark]
  );

  return (
    <Card className="h-full min-w-0 overflow-hidden">
      <CardHeader className="p-4 pb-0 min-[360px]:p-5 min-[360px]:pb-0 sm:p-6 sm:pb-0">
        <CardTitle className="break-words text-lg min-[360px]:text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent className="p-3 pt-0 min-[360px]:p-4 min-[360px]:pt-0 sm:p-6 sm:pt-0">
        <div className="h-[200px] min-[360px]:h-[230px] sm:h-[280px]">
          {variant === "line" ? <Line data={data} options={options} /> : <Bar data={data} options={options} />}
        </div>
      </CardContent>
    </Card>
  );
}

export default memo(PerformanceChart);