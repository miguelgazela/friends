"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { giftSchema, type GiftFormData } from "@/lib/schemas/gift";

export async function createGift(formData: GiftFormData) {
  const parsed = giftSchema.safeParse(formData);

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

  const { data: gift, error } = await supabase
    .from("gift_ideas")
    .insert({
      user_id: user.id,
      friend_id: data.friend_id,
      title: data.title,
      url: data.url || null,
      price_range: data.price_range || null,
      occasion: data.occasion || null,
      notes: data.notes || null,
    })
    .select()
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  revalidatePath(`/friends/${data.friend_id}/gifts`);
  revalidatePath(`/friends/${data.friend_id}`);

  return { data: gift, error: null };
}

export async function updateGift(id: string, data: Partial<GiftFormData>) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const updateData: Record<string, unknown> = {};
  if (data.title !== undefined) updateData.title = data.title;
  if (data.url !== undefined) updateData.url = data.url || null;
  if (data.price_range !== undefined)
    updateData.price_range = data.price_range || null;
  if (data.occasion !== undefined) updateData.occasion = data.occasion || null;
  if (data.notes !== undefined) updateData.notes = data.notes || null;

  const { data: gift, error } = await supabase
    .from("gift_ideas")
    .update(updateData)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("friend_id")
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/friends/${gift.friend_id}/gifts`);
  revalidatePath(`/friends/${gift.friend_id}`);

  return { success: true };
}

export async function toggleGiftPurchased(id: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  // First fetch the current state
  const { data: existing, error: fetchError } = await supabase
    .from("gift_ideas")
    .select("purchased, friend_id")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (fetchError || !existing) {
    return { error: "Gift not found" };
  }

  const { error } = await supabase
    .from("gift_ideas")
    .update({ purchased: !existing.purchased })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/friends/${existing.friend_id}/gifts`);
  revalidatePath(`/friends/${existing.friend_id}`);

  return { success: true };
}

export async function deleteGift(id: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  // Fetch the friend_id before deleting so we can revalidate
  const { data: gift, error: fetchError } = await supabase
    .from("gift_ideas")
    .select("friend_id")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (fetchError || !gift) {
    return { error: "Gift not found" };
  }

  const { error } = await supabase
    .from("gift_ideas")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/friends/${gift.friend_id}/gifts`);
  revalidatePath(`/friends/${gift.friend_id}`);

  return { success: true };
}
