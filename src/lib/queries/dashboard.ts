import { createClient } from "@/lib/supabase/server";
import { calculateDrift, type DriftStatus } from "@/lib/utils/drift";
import {
  subDays,
  parseISO,
  getMonth,
  getDate,
  differenceInDays,
} from "date-fns";
import type { Tables } from "@/lib/database.types";

export type DriftingFriend = Tables<"friends"> & {
  driftStatus: DriftStatus;
  daysSince: number | null;
  daysOverdue: number;
};

export type UpcomingBirthday = Tables<"friends"> & {
  daysUntilBirthday: number;
  nextBirthday: Date;
};

export type UpcomingAnniversary = Tables<"friends"> & {
  daysUntilAnniversary: number;
  nextAnniversary: Date;
};

export type RecentInteraction = {
  id: string;
  type: string;
  date: string;
  notes: string | null;
  friend_id: string;
  friend: {
    id: string;
    first_name: string;
    last_name: string | null;
  };
};

export type OpenThread = {
  id: string;
  title: string;
  description: string | null;
  friend_id: string;
  created_at: string;
  friend: {
    id: string;
    first_name: string;
    last_name: string | null;
  };
};

export interface DashboardData {
  upcomingBirthdays: UpcomingBirthday[];
  upcomingAnniversaries: UpcomingAnniversary[];
  driftingFriends: DriftingFriend[];
  recentInteractions: RecentInteraction[];
  openThreads: OpenThread[];
  friendCount: number;
  interactionCount: number;
}

function computeDaysUntilBirthday(birthday: string): number {
  const today = new Date();
  const bday = parseISO(birthday);
  const thisYear = today.getFullYear();

  // Set the birthday to this year
  let nextBirthday = new Date(thisYear, getMonth(bday), getDate(bday));

  // If the birthday has already passed this year, use next year
  if (nextBirthday < today) {
    nextBirthday = new Date(thisYear + 1, getMonth(bday), getDate(bday));
  }

  return differenceInDays(nextBirthday, today);
}

export async function getDashboardData(): Promise<{
  data: DashboardData | null;
  error: string | null;
}> {
  const supabase = createClient();

  // Fetch all non-archived friends
  const { data: friends, error: friendsError } = await supabase
    .from("friends")
    .select("*")
    .is("archived_at", null);

  if (friendsError) {
    return { data: null, error: friendsError.message };
  }

  const allFriends = friends || [];

  // --- Upcoming Birthdays (next 30 days) ---
  const upcomingBirthdays: UpcomingBirthday[] = allFriends
    .filter((f) => f.birthday)
    .map((f) => {
      const daysUntil = computeDaysUntilBirthday(f.birthday!);
      const bday = parseISO(f.birthday!);
      const thisYear = new Date().getFullYear();
      let nextBirthday = new Date(thisYear, getMonth(bday), getDate(bday));
      if (nextBirthday < new Date()) {
        nextBirthday = new Date(thisYear + 1, getMonth(bday), getDate(bday));
      }
      return { ...f, daysUntilBirthday: daysUntil, nextBirthday };
    })
    .filter((f) => f.daysUntilBirthday >= 0 && f.daysUntilBirthday <= 30)
    .sort((a, b) => a.daysUntilBirthday - b.daysUntilBirthday);

  // --- Upcoming Anniversaries (next 30 days, partners with anniversary) ---
  const upcomingAnniversaries: UpcomingAnniversary[] = allFriends
    .filter((f) => f.anniversary && f.relationship_type === "partner")
    .map((f) => {
      const daysUntil = computeDaysUntilBirthday(f.anniversary!);
      const anniv = parseISO(f.anniversary!);
      const thisYear = new Date().getFullYear();
      let nextAnniversary = new Date(thisYear, getMonth(anniv), getDate(anniv));
      if (nextAnniversary < new Date()) {
        nextAnniversary = new Date(thisYear + 1, getMonth(anniv), getDate(anniv));
      }
      return { ...f, daysUntilAnniversary: daysUntil, nextAnniversary };
    })
    .filter((f) => f.daysUntilAnniversary >= 0 && f.daysUntilAnniversary <= 30)
    .sort((a, b) => a.daysUntilAnniversary - b.daysUntilAnniversary);

  // --- Drifting Friends (amber or red drift) ---
  const driftingFriends: DriftingFriend[] = allFriends
    .map((f) => {
      const drift = calculateDrift(
        f.last_interaction_at,
        f.desired_contact_frequency_days
      );
      return { ...f, driftStatus: drift.status, daysSince: drift.daysSince, daysOverdue: drift.daysOverdue };
    })
    .filter((f) => f.driftStatus === "amber" || f.driftStatus === "red")
    .sort((a, b) => b.daysOverdue - a.daysOverdue)
    .slice(0, 5);

  // --- Recent Interactions (last 5) ---
  const { data: recentInteractionsData } = await supabase
    .from("interactions")
    .select(
      "id, type, date, notes, friend_id, friend:friends!interactions_friend_id_fkey(id, first_name, last_name)"
    )
    .order("date", { ascending: false })
    .limit(5);

  const recentInteractions = (recentInteractionsData || []) as unknown as RecentInteraction[];

  // --- Open Threads (last 5) ---
  const { data: openThreadsData } = await supabase
    .from("threads")
    .select(
      "id, title, description, friend_id, created_at, friend:friends!threads_friend_id_fkey(id, first_name, last_name)"
    )
    .eq("status", "open")
    .order("created_at", { ascending: false })
    .limit(5);

  const openThreads = (openThreadsData || []) as unknown as OpenThread[];

  // --- Quick Stats ---
  const friendCount = allFriends.length;

  const thirtyDaysAgo = subDays(new Date(), 30).toISOString();
  const { count: interactionCount } = await supabase
    .from("interactions")
    .select("id", { count: "exact", head: true })
    .gte("date", thirtyDaysAgo);

  return {
    data: {
      upcomingBirthdays,
      upcomingAnniversaries,
      driftingFriends,
      recentInteractions,
      openThreads,
      friendCount,
      interactionCount: interactionCount ?? 0,
    },
    error: null,
  };
}
