import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/database.types";

export type Circle = Tables<"circles">;
export type CircleWithMembers = Circle & {
  members: {
    id: string;
    first_name: string;
    last_name: string | null;
    avatar_url: string | null;
    last_interaction_at: string | null;
    desired_contact_frequency_days: number;
    location: string | null;
    company: string | null;
    job_title: string | null;
    interests: string[] | null;
    nickname: string | null;
    email: string | null;
    phone: string | null;
    birthday: string | null;
    how_we_met: string | null;
    family_details: string | null;
    food_preferences: string | null;
    notes: string | null;
    user_id: string;
    archived_at: string | null;
    relationship_type: string;
    anniversary: string | null;
    family_role: string | null;
    created_at: string;
    updated_at: string;
  }[];
  memberCount: number;
};

export async function getCircles() {
  const supabase = createClient();

  const { data: circles, error } = await supabase
    .from("circles")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    return { data: null, error: error.message };
  }

  // Get member counts for each circle
  const circlesWithCounts = await Promise.all(
    (circles ?? []).map(async (circle) => {
      const { count } = await supabase
        .from("friend_circles")
        .select("*", { count: "exact", head: true })
        .eq("circle_id", circle.id);

      return {
        ...circle,
        memberCount: count ?? 0,
      };
    })
  );

  return { data: circlesWithCounts, error: null };
}

export async function getCircleById(id: string) {
  const supabase = createClient();

  const { data: circle, error: circleError } = await supabase
    .from("circles")
    .select("*")
    .eq("id", id)
    .single();

  if (circleError) {
    return { data: null, error: circleError.message };
  }

  // Get member friends through the join table
  const { data: friendCircles, error: fcError } = await supabase
    .from("friend_circles")
    .select("friend_id")
    .eq("circle_id", id);

  if (fcError) {
    return {
      data: { ...circle, members: [], memberCount: 0 } as CircleWithMembers,
      error: null,
    };
  }

  const friendIds = friendCircles.map((fc) => fc.friend_id);

  if (friendIds.length === 0) {
    return {
      data: { ...circle, members: [], memberCount: 0 } as CircleWithMembers,
      error: null,
    };
  }

  const { data: friends } = await supabase
    .from("friends")
    .select("*")
    .in("id", friendIds)
    .order("first_name", { ascending: true });

  return {
    data: {
      ...circle,
      members: friends ?? [],
      memberCount: friends?.length ?? 0,
    } as CircleWithMembers,
    error: null,
  };
}

export async function getCirclesForFriend(friendId: string) {
  const supabase = createClient();

  const { data: friendCircles, error: fcError } = await supabase
    .from("friend_circles")
    .select("circle_id")
    .eq("friend_id", friendId);

  if (fcError) {
    return { data: [], error: fcError.message };
  }

  const circleIds = friendCircles.map((fc) => fc.circle_id);

  if (circleIds.length === 0) {
    return { data: [], error: null };
  }

  const { data: circles, error } = await supabase
    .from("circles")
    .select("*")
    .in("id", circleIds)
    .order("name", { ascending: true });

  if (error) {
    return { data: [], error: error.message };
  }

  return { data: circles as Circle[], error: null };
}
