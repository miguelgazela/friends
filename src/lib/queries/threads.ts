import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/database.types";

export type Thread = Tables<"threads">;
export type ThreadUpdate = Tables<"thread_updates">;

export type ThreadWithUpdates = Thread & {
  thread_updates: ThreadUpdate[];
};

export type ThreadWithFriend = Thread & {
  friend: {
    id: string;
    first_name: string;
    last_name: string | null;
  };
};

export async function getThreadsByFriend(friendId: string) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("threads")
    .select("*")
    .eq("friend_id", friendId)
    .order("status", { ascending: true }) // 'open' before 'resolved'
    .order("created_at", { ascending: false });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as Thread[], error: null };
}

export async function getThreadById(id: string) {
  const supabase = createClient();

  const { data: thread, error: threadError } = await supabase
    .from("threads")
    .select("*")
    .eq("id", id)
    .single();

  if (threadError) {
    return { data: null, error: threadError.message };
  }

  const { data: updates, error: updatesError } = await supabase
    .from("thread_updates")
    .select("*")
    .eq("thread_id", id)
    .order("created_at", { ascending: false });

  if (updatesError) {
    return {
      data: { ...thread, thread_updates: [] } as ThreadWithUpdates,
      error: null,
    };
  }

  return {
    data: { ...thread, thread_updates: updates } as ThreadWithUpdates,
    error: null,
  };
}

export async function getAllOpenThreads() {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("threads")
    .select(
      "*, friend:friends!threads_friend_id_fkey(id, first_name, last_name)"
    )
    .eq("status", "open")
    .order("created_at", { ascending: false });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as ThreadWithFriend[], error: null };
}
