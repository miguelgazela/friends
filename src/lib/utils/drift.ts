import { differenceInDays, parseISO } from "date-fns";

export type DriftStatus = "green" | "amber" | "red";

export function calculateDrift(
  lastInteractionAt: string | null,
  desiredFrequencyDays: number
): { status: DriftStatus; daysSince: number | null; daysOverdue: number } {
  if (!lastInteractionAt) {
    return { status: "red", daysSince: null, daysOverdue: desiredFrequencyDays };
  }

  const daysSince = differenceInDays(new Date(), parseISO(lastInteractionAt));
  const threshold = desiredFrequencyDays;
  const amberThreshold = Math.floor(threshold * 1.5);

  if (daysSince <= threshold) {
    return { status: "green", daysSince, daysOverdue: 0 };
  } else if (daysSince <= amberThreshold) {
    return { status: "amber", daysSince, daysOverdue: daysSince - threshold };
  } else {
    return { status: "red", daysSince, daysOverdue: daysSince - threshold };
  }
}

export function getDriftLabel(status: DriftStatus): string {
  switch (status) {
    case "green":
      return "On track";
    case "amber":
      return "Drifting";
    case "red":
      return "Overdue";
  }
}
