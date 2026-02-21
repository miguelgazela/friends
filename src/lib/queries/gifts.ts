import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/database.types";

export type Gift = Tables<"gift_ideas">;

export async function getGiftsByFriend(friendId: string) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("gift_ideas")
    .select("*")
    .eq("friend_id", friendId)
    .order("purchased", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as Gift[], error: null };
}

export async function getGiftById(id: string) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("gift_ideas")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as Gift, error: null };
}
