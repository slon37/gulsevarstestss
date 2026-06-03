import { useCallback, useEffect, useRef, useState } from "react";

export function useTimer(initialMinutes = 20, onTick?: (elapsed: number) => void) {
  const [secondsLeft, setSecondsLeft] = useState(initialMinutes * 60);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<number | null>(null);

  const clear = useCallback(() => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!running) {
      clear();
      return;
    }
    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((s) => {
        const next = s - 1;
        onTick?.(1);
        if (next <= 0) {
          setRunning(false);
          return 0;
        }
        return next;
      });
    }, 1000);
    return clear;
  }, [running, clear, onTick]);

  const start = () => setRunning(true);
  const pause = () => setRunning(false);
  const reset = (minutes = initialMinutes) => {
    setRunning(false);
    setSecondsLeft(minutes * 60);
  };

  const fmt = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  return { secondsLeft, running, start, pause, reset, fmt, isDone: secondsLeft <= 0 };
}
