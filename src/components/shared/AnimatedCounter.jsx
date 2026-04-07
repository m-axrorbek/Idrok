import { useEffect, useState } from "react";

export default function AnimatedCounter({ value, suffix = "", duration = 1200 }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let frame = 0;
    const startedAt = performance.now();

    const updateValue = (timestamp) => {
      const progress = Math.min((timestamp - startedAt) / duration, 1);
      setCount(Math.round(progress * value));

      if (progress < 1) {
        frame = window.requestAnimationFrame(updateValue);
      }
    };

    frame = window.requestAnimationFrame(updateValue);
    return () => window.cancelAnimationFrame(frame);
  }, [duration, value]);

  return (
    <span>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}
