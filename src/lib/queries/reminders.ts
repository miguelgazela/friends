import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/database.types";

export type Reminder = Tables<"reminders">;
export type ReminderWithFriend = Reminder & {
  friend: {
    id: string;
    first_name: string;
    last_name: string | null;
  } | null;
};

export async function getPendingReminders() {
  const supabase = createClient();
  const now = new Date().toISOString();

  // Fetch reminders that are pending and due, or snoozed but snooze has expired
  const { data: pendingReminders, error: pendingError } = await supabase
    .from("reminders")
    .select(
      "*, friend:friends!reminders_friend_id_fkey(id, first_name, last_name)"
    )
    .eq("status", "pending")
    .lte("due_at", now)
    .order("due_at", { ascending: true });

  const { data: unsnoozedReminders, error: unsnoozedError } = await supabase
    .from("reminders")
    .select(
      "*, friend:friends!reminders_friend_id_fkey(id, first_name, last_name)"
    )
    .eq("status", "snoozed")
    .lte("snoozed_until", now)
    .order("due_at", { ascending: true });

  if (pendingError || unsnoozedError) {
    return {
      data: null,
      error: pendingError?.message || unsnoozedError?.message || "Unknown error",
    };
  }

  const combined = [
    ...((pendingReminders || []) as unknown as ReminderWithFriend[]),
    ...((unsnoozedReminders || []) as unknown as ReminderWithFriend[]),
  ].sort(
    (a, b) => new Date(a.due_at).getTime() - new Date(b.due_at).getTime()
  );

  return { data: combined, error: null };
}

export async function getAllReminders(
  options: { status?: "pending" | "dismissed" | "snoozed" | "acted" } = {}
) {
  const supabase = createClient();

  let query = supabase
    .from("reminders")
    .select(
      "*, friend:friends!reminders_friend_id_fkey(id, first_name, last_name)"
    )
    .order("due_at", { ascending: false });

  if (options.status) {
    query = query.eq("status", options.status);
  }

  const { data, error } = await query;

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as unknown as ReminderWithFriend[], error: null };
}
