import type { ChallengeData } from "../types";
import raw from "./challenge.json";

export const challenge = raw as unknown as ChallengeData;

export function getDay(dayNum: number) {
  return challenge.days.find((d) => d.day === dayNum);
}

export function getTestDays(testNum: number) {
  return challenge.days.filter((d) => d.testGroup === testNum);
}
