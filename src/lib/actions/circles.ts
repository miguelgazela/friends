"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { circleSchema, type CircleFormData } from "@/lib/schemas/circle";

export async function createCircle(formData: CircleFormData) {
  const parsed = circleSchema.safeParse(formData);

  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0].message };
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { data: null, error: "Not authenticated" };
  }

  const data = parsed.data;

  const { data: circle, error } = await supabase
    .from("circles")
    .insert({
      user_id: user.id,
      name: data.name,
      color: data.color || "#f59e0b",
      description: data.description || null,
    })
    .select()
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  revalidatePath("/circles");

  return { data: circle, error: null };
}

export async function updateCircle(id: string, formData: CircleFormData) {
  const parsed = circleSchema.safeParse(formData);

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const data = parsed.data;

  const { error } = await supabase
    .from("circles")
    .update({
      name: data.name,
      color: data.color || "#f59e0b",
      description: data.description || null,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/circles");
  revalidatePath(`/circles/${id}`);

  return { success: true };
}

export async function deleteCircle(id: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  // Delete cascades through friend_circles
  const { error } = await supabase
    .from("circles")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/circles");
  revalidatePath("/friends");

  return { success: true };
}

export async function addFriendToCircle(friendId: string, circleId: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  // Verify the circle belongs to the user
  const { data: circle, error: circleError } = await supabase
    .from("circles")
    .select("id")
    .eq("id", circleId)
    .eq("user_id", user.id)
    .single();

  if (circleError || !circle) {
    return { error: "Circle not found" };
  }

  // Verify the friend belongs to the user
  const { data: friend, error: friendError } = await supabase
    .from("friends")
    .select("id")
    .eq("id", friendId)
    .eq("user_id", user.id)
    .single();

  if (friendError || !friend) {
    return { error: "Friend not found" };
  }

  const { error } = await supabase.from("friend_circles").insert({
    friend_id: friendId,
    circle_id: circleId,
  });

  if (error) {
    // Ignore duplicate key errors
    if (error.code === "23505") {
      return { success: true };
    }
    return { error: error.message };
  }

  revalidatePath("/circles");
  revalidatePath(`/circles/${circleId}`);
  revalidatePath(`/friends/${friendId}`);

  return { success: true };
}

export async function removeFriendFromCircle(
  friendId: string,
  circleId: string
) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  // Verify the circle belongs to the user
  const { data: circle, error: circleError } = await supabase
    .from("circles")
    .select("id")
    .eq("id", circleId)
    .eq("user_id", user.id)
    .single();

  if (circleError || !circle) {
    return { error: "Circle not found" };
  }

  const { error } = await supabase
    .from("friend_circles")
    .delete()
    .eq("friend_id", friendId)
    .eq("circle_id", circleId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/circles");
  revalidatePath(`/circles/${circleId}`);
  revalidatePath(`/friends/${friendId}`);

  return { success: true };
}
