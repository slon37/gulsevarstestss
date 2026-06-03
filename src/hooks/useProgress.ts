import { useCallback, useEffect, useState } from "react";
import type { DayProgress, ProgressMap } from "../types";

const STORAGE_KEY = "ielts-reading-challenge-progress";

function loadProgress(): ProgressMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<ProgressMap>(loadProgress);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }, [progress]);

  const getDayProgress = useCallback(
    (day: number): DayProgress => {
      const key = String(day);
      return (
        progress[key] ?? {
          completed: false,
          answers: {},
          checked: {},
          timeSpent: 0,
        }
      );
    },
    [progress]
  );

  const saveAnswer = useCallback((day: number, qNum: number, value: string) => {
    const key = String(day);
    setProgress((prev) => {
      const dayData = prev[key] ?? {
        completed: false,
        answers: {},
        checked: {},
        timeSpent: 0,
      };
      return {
        ...prev,
        [key]: {
          ...dayData,
          answers: { ...dayData.answers, [String(qNum)]: value },
          checked: { ...dayData.checked, [String(qNum)]: false },
        },
      };
    });
  }, []);

  const markChecked = useCallback((day: number, qNum: number, correct: boolean) => {
    const key = String(day);
    setProgress((prev) => {
      const dayData = prev[key] ?? {
        completed: false,
        answers: {},
        checked: {},
        timeSpent: 0,
      };
      return {
        ...prev,
        [key]: {
          ...dayData,
          checked: { ...dayData.checked, [String(qNum)]: correct },
        },
      };
    });
  }, []);

  const markDayComplete = useCallback((day: number) => {
    const key = String(day);
    setProgress((prev) => ({
      ...prev,
      [key]: { ...(prev[key] ?? getDayProgress(day)), completed: true },
    }));
  }, [getDayProgress]);

  const addTime = useCallback((day: number, seconds: number) => {
    const key = String(day);
    setProgress((prev) => {
      const dayData = prev[key] ?? {
        completed: false,
        answers: {},
        checked: {},
        timeSpent: 0,
      };
      return {
        ...prev,
        [key]: { ...dayData, timeSpent: dayData.timeSpent + seconds },
      };
    });
  }, []);

  const resetDay = useCallback((day: number) => {
    const key = String(day);
    setProgress((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const completedCount = Object.values(progress).filter((p) => p.completed).length;

  return {
    progress,
    getDayProgress,
    saveAnswer,
    markChecked,
    markDayComplete,
    addTime,
    resetDay,
    completedCount,
  };
}
