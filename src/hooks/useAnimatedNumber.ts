import { useEffect, useRef, useState } from "react";

export function useAnimatedNumber(target: number, duration = 800) {
  const [value, setValue] = useState(target);
  const startRef = useRef(target);
  const fromRef = useRef(target);

  useEffect(() => {
    fromRef.current = value;
    startRef.current = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - startRef.current) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(fromRef.current + (target - fromRef.current) * eased));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  return value;
}