import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/database.types";

export type Interaction = Tables<"interactions">;
export type InteractionWithFriend = Interaction & {
  friend: {
    id: string;
    first_name: string;
    last_name: string | null;
  };
};

interface GetInteractionsOptions {
  friendId?: string;
  limit?: number;
  offset?: number;
}

export async function getInteractions(options: GetInteractionsOptions = {}) {
  const { friendId, limit = 50, offset = 0 } = options;
  const supabase = createClient();

  let query = supabase
    .from("interactions")
    .select("*, friend:friends!interactions_friend_id_fkey(id, first_name, last_name)")
    .order("date", { ascending: false })
    .range(offset, offset + limit - 1);

  if (friendId) {
    query = query.eq("friend_id", friendId);
  }

  const { data, error } = await query;

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as InteractionWithFriend[], error: null };
}

export async function getInteractionById(id: string) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("interactions")
    .select("*, friend:friends!interactions_friend_id_fkey(id, first_name, last_name)")
    .eq("id", id)
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as InteractionWithFriend, error: null };
}

export async function getRecentInteractions(limit: number = 50) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("interactions")
    .select("*, friend:friends!interactions_friend_id_fkey(id, first_name, last_name)")
    .order("date", { ascending: false })
    .limit(limit);

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as InteractionWithFriend[], error: null };
}
