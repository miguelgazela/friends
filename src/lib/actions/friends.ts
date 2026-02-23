"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { friendSchema, type FriendFormData } from "@/lib/schemas/friend";

export async function createFriend(formData: FriendFormData) {
  const parsed = friendSchema.safeParse(formData);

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

  const { data: friend, error } = await supabase
    .from("friends")
    .insert({
      user_id: user.id,
      first_name: data.first_name,
      last_name: data.last_name || null,
      nickname: data.nickname || null,
      email: data.email || null,
      phone: data.phone || null,
      birthday: data.birthday || null,
      location: data.location || null,
      company: data.company || null,
      job_title: data.job_title || null,
      how_we_met: data.how_we_met || null,
      family_details: data.family_details || null,
      interests: data.interests.length > 0 ? data.interests : null,
      food_preferences: data.food_preferences || null,
      notes: data.notes || null,
      desired_contact_frequency_days: data.desired_contact_frequency_days,
      relationship_type: data.relationship_type,
      anniversary: data.anniversary || null,
      family_role: data.family_role || null,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/friends");
  redirect(`/friends/${friend.id}`);
}

export async function updateFriend(id: string, formData: FriendFormData) {
  const parsed = friendSchema.safeParse(formData);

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
    .from("friends")
    .update({
      first_name: data.first_name,
      last_name: data.last_name || null,
      nickname: data.nickname || null,
      email: data.email || null,
      phone: data.phone || null,
      birthday: data.birthday || null,
      location: data.location || null,
      company: data.company || null,
      job_title: data.job_title || null,
      how_we_met: data.how_we_met || null,
      family_details: data.family_details || null,
      interests: data.interests.length > 0 ? data.interests : null,
      food_preferences: data.food_preferences || null,
      notes: data.notes || null,
      desired_contact_frequency_days: data.desired_contact_frequency_days,
      relationship_type: data.relationship_type,
      anniversary: data.anniversary || null,
      family_role: data.family_role || null,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/friends/${id}`);
  revalidatePath("/friends");
  return { success: true };
}

export async function deleteFriend(id: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { error } = await supabase
    .from("friends")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/friends");
  redirect("/friends");
}

export async function archiveFriend(id: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { error } = await supabase
    .from("friends")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/friends/${id}`);
  revalidatePath("/friends");
  return { success: true };
}

export async function restoreFriend(id: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { error } = await supabase
    .from("friends")
    .update({ archived_at: null })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/friends/${id}`);
  revalidatePath("/friends");
  return { success: true };
}
