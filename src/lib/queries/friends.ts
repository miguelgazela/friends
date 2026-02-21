import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/database.types";

export type Friend = Tables<"friends">;
export type FriendWithCircles = Friend & {
  circles: Tables<"circles">[];
};
export type Interaction = Tables<"interactions">;
export type FriendWithInteractions = Friend & {
  interactions: Interaction[];
};

interface GetFriendsOptions {
  search?: string;
  circleId?: string;
  includeArchived?: boolean;
}

export async function getFriends(options: GetFriendsOptions = {}) {
  const { search, circleId, includeArchived = false } = options;
  const supabase = createClient();

  if (circleId) {
    // When filtering by circle, query friend_circles first to get friend IDs
    const { data: friendCircles, error: fcError } = await supabase
      .from("friend_circles")
      .select("friend_id")
      .eq("circle_id", circleId);

    if (fcError) {
      return { data: null, error: fcError.message };
    }

    const friendIds = friendCircles.map((fc) => fc.friend_id);

    if (friendIds.length === 0) {
      return { data: [], error: null };
    }

    let query = supabase
      .from("friends")
      .select("*")
      .in("id", friendIds)
      .order("first_name", { ascending: true });

    if (!includeArchived) {
      query = query.is("archived_at", null);
    }

    if (search) {
      query = query.or(
        `first_name.ilike.%${search}%,last_name.ilike.%${search}%`
      );
    }

    const { data, error } = await query;
    return { data, error: error?.message ?? null };
  }

  // Standard query without circle filter
  let query = supabase
    .from("friends")
    .select("*")
    .order("first_name", { ascending: true });

  if (!includeArchived) {
    query = query.is("archived_at", null);
  }

  if (search) {
    query = query.or(
      `first_name.ilike.%${search}%,last_name.ilike.%${search}%`
    );
  }

  const { data, error } = await query;
  return { data, error: error?.message ?? null };
}

export async function getFriendById(id: string) {
  const supabase = createClient();

  const { data: friend, error: friendError } = await supabase
    .from("friends")
    .select("*")
    .eq("id", id)
    .single();

  if (friendError) {
    return { data: null, error: friendError.message };
  }

  // Fetch circles for this friend via the join table
  const { data: friendCircles, error: fcError } = await supabase
    .from("friend_circles")
    .select("circle_id")
    .eq("friend_id", id);

  if (fcError) {
    return {
      data: { ...friend, circles: [] } as FriendWithCircles,
      error: null,
    };
  }

  const circleIds = friendCircles.map((fc) => fc.circle_id);

  if (circleIds.length === 0) {
    return {
      data: { ...friend, circles: [] } as FriendWithCircles,
      error: null,
    };
  }

  const { data: circles } = await supabase
    .from("circles")
    .select("*")
    .in("id", circleIds);

  return {
    data: { ...friend, circles: circles ?? [] } as FriendWithCircles,
    error: null,
  };
}

export async function getFriendWithInteractions(id: string) {
  const supabase = createClient();

  const { data: friend, error: friendError } = await supabase
    .from("friends")
    .select("*")
    .eq("id", id)
    .single();

  if (friendError) {
    return { data: null, error: friendError.message };
  }

  const { data: interactions, error: interactionsError } = await supabase
    .from("interactions")
    .select("*")
    .eq("friend_id", id)
    .order("date", { ascending: false })
    .limit(10);

  if (interactionsError) {
    return {
      data: { ...friend, interactions: [] } as FriendWithInteractions,
      error: null,
    };
  }

  return {
    data: { ...friend, interactions } as FriendWithInteractions,
    error: null,
  };
}
