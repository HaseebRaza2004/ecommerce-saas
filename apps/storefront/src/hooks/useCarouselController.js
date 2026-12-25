"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useCarouselController({
  count = 0,
  intervalMs = 6000,
  isRtl = false,
  motionPreset = "expressive",
}) {
  const [rawIndex, setRawIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const touchStartX = useRef(0);

  const activeIndex = count > 0 ? ((rawIndex % count) + count) % count : 0;
  const paused =
    userPaused || hovered || count <= 1 || motionPreset === "minimal";

  const goTo = useCallback(
    (index) => {
      if (count <= 0) return;
      setRawIndex(((index % count) + count) % count);
    },
    [count],
  );

  const next = useCallback(() => {
    if (count <= 1) return;
    setRawIndex((prev) => (prev + 1) % count);
  }, [count]);

  const prev = useCallback(() => {
    if (count <= 1) return;
    setRawIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  const togglePause = useCallback(() => setUserPaused((v) => !v), []);

  useEffect(() => {
    if (paused) return undefined;
    const id = setInterval(() => {
      setRawIndex((prevIdx) => (prevIdx + 1) % count);
    }, intervalMs);
    return () => clearInterval(id);
  }, [paused, count, intervalMs]);

  const onTouchStart = useCallback((e) => {
    touchStartX.current = e.touches?.[0]?.clientX || 0;
  }, []);

  const onTouchEnd = useCallback(
    (e) => {
      const endX = e.changedTouches?.[0]?.clientX || 0;
      const delta = endX - touchStartX.current;
      if (Math.abs(delta) < 42) return;
      const forward = isRtl ? delta > 0 : delta < 0;
      if (forward) next();
      else prev();
    },
    [isRtl, next, prev],
  );

  const onKeyDown = useCallback(
    (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        if (isRtl) prev();
        else next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (isRtl) next();
        else prev();
      }
    },
    [isRtl, next, prev],
  );

  return {
    activeIndex,
    paused,
    userPaused,
    goTo,
    next,
    prev,
    togglePause,
    bindContainer: {
      onMouseEnter: () => setHovered(true),
      onMouseLeave: () => setHovered(false),
      onTouchStart,
      onTouchEnd,
      onKeyDown,
    },
  };
};