"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import {
  interactionSchema,
  type InteractionFormData,
} from "@/lib/schemas/interaction";

export async function createInteraction(formData: InteractionFormData) {
  const parsed = interactionSchema.safeParse(formData);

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

  const { data: interaction, error } = await supabase
    .from("interactions")
    .insert({
      user_id: user.id,
      friend_id: data.friend_id,
      type: data.type,
      date: data.date,
      notes: data.notes || null,
      mood: data.mood || null,
      promises:
        data.promises && data.promises.length > 0 ? data.promises : null,
    })
    .select()
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  // Update the friend's last_interaction_at if this interaction is the most recent
  await supabase
    .from("friends")
    .update({ last_interaction_at: data.date })
    .eq("id", data.friend_id)
    .eq("user_id", user.id)
    .or(`last_interaction_at.is.null,last_interaction_at.lt.${data.date}`);

  revalidatePath(`/friends/${data.friend_id}`);
  revalidatePath("/interactions");
  revalidatePath("/friends");

  return { data: interaction, error: null };
}

export async function updateInteraction(
  id: string,
  formData: Partial<InteractionFormData>
) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const updateData: Record<string, unknown> = {};

  if (formData.type !== undefined) updateData.type = formData.type;
  if (formData.date !== undefined) updateData.date = formData.date;
  if (formData.notes !== undefined)
    updateData.notes = formData.notes || null;
  if (formData.mood !== undefined) updateData.mood = formData.mood || null;
  if (formData.promises !== undefined)
    updateData.promises =
      formData.promises && formData.promises.length > 0
        ? formData.promises
        : null;

  const { error } = await supabase
    .from("interactions")
    .update(updateData)
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  if (formData.friend_id) {
    revalidatePath(`/friends/${formData.friend_id}`);
  }
  revalidatePath("/interactions");

  return { success: true };
}

export async function deleteInteraction(id: string, friendId: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { error } = await supabase
    .from("interactions")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/friends/${friendId}`);
  revalidatePath("/interactions");
  revalidatePath("/friends");

  return { success: true };
}

export async function togglePromise(
  interactionId: string,
  promiseIndex: number
) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  // Fetch the current interaction
  const { data: interaction, error: fetchError } = await supabase
    .from("interactions")
    .select("*")
    .eq("id", interactionId)
    .eq("user_id", user.id)
    .single();

  if (fetchError || !interaction) {
    return { error: fetchError?.message || "Interaction not found" };
  }

  const promises = (interaction.promises as Array<{
    text: string;
    fulfilled: boolean;
  }>) || [];

  if (promiseIndex < 0 || promiseIndex >= promises.length) {
    return { error: "Invalid promise index" };
  }

  promises[promiseIndex].fulfilled = !promises[promiseIndex].fulfilled;

  const { error: updateError } = await supabase
    .from("interactions")
    .update({ promises })
    .eq("id", interactionId)
    .eq("user_id", user.id);

  if (updateError) {
    return { error: updateError.message };
  }

  revalidatePath(`/friends/${interaction.friend_id}`);
  revalidatePath("/interactions");

  return { success: true };
}
