"use client";

import { useSyncExternalStore } from "react";

let currentTickMs = 0;
let intervalId = null;
const listeners = new Set();

function subscribeClock(listener) {
  if (typeof window !== "undefined" && currentTickMs === 0) {
    currentTickMs = Math.floor(Date.now() / 1000) * 1000;
  }
  listeners.add(listener);

  if (!intervalId && typeof window !== "undefined") {
    intervalId = window.setInterval(() => {
      currentTickMs = Math.floor(Date.now() / 1000) * 1000;
      listeners.forEach((cb) => cb());
    }, 1000);
  }

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && intervalId) {
      window.clearInterval(intervalId);
      intervalId = null;
    }
  };
}

function getClientClock() {
  if (typeof window === "undefined") return 0;
  if (currentTickMs === 0) {
    currentTickMs = Math.floor(Date.now() / 1000) * 1000;
  }
  return currentTickMs;
}

function getServerClock() {
  return 0;
}

export function useCountdown(targetTimestampMs) {
  const nowMs = useSyncExternalStore(
    subscribeClock,
    getClientClock,
    getServerClock,
  );

  if (!nowMs || !targetTimestampMs) {
    return {
      ready: false,
      expired: false,
      days: "--",
      hours: "--",
      minutes: "--",
      seconds: "--",
    };
  }

  const diffSec = Math.max(0, Math.floor((targetTimestampMs - nowMs) / 1000));
  return {
    ready: true,
    expired: diffSec <= 0,
    days: String(Math.floor(diffSec / 86400)).padStart(2, "0"),
    hours: String(Math.floor((diffSec % 86400) / 3600)).padStart(2, "0"),
    minutes: String(Math.floor((diffSec % 3600) / 60)).padStart(2, "0"),
    seconds: String(diffSec % 60).padStart(2, "0"),
  };
};