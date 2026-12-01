"use client";

import { useEffect, useState } from "react";

export function useCooldown(initialSeconds = 0) {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    if (seconds <= 0) return undefined;
    const timer = window.setInterval(() => {
      setSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [seconds]);

  return {
    seconds,
    isCoolingDown: seconds > 0,
    startCooldown: (sec = 60) => setSeconds(sec),
  };
};