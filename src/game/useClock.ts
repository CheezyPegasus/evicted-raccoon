import { useState, useEffect } from "react";
export function useClock() {
  const [t, setT] = useState(0);
  useEffect(() => {
    let f: number;
    let last = 0;
    const tick = (n: number) => {
      if (n - last > 40) {
        last = n;
        setT(n / 1000);
      }
      f = requestAnimationFrame(tick);
    };
    f = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(f);
  }, []);
  return t;
}
