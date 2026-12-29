import { useEffect, useState } from "react";

/** The visitor's current time, refreshed every 30 seconds. Null until the page runs in the browser. */
export function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}
