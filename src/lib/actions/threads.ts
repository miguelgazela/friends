"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import {
  threadSchema,
  threadUpdateSchema,
  type ThreadFormData,
  type ThreadUpdateFormData,
} from "@/lib/schemas/thread";

export async function createThread(formData: ThreadFormData) {
  const parsed = threadSchema.safeParse(formData);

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

  const { data: thread, error } = await supabase
    .from("threads")
    .insert({
      user_id: user.id,
      friend_id: data.friend_id,
      title: data.title,
      description: data.description || null,
    })
    .select()
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  revalidatePath(`/friends/${data.friend_id}`);
  revalidatePath(`/friends/${data.friend_id}/threads`);
  revalidatePath("/threads");

  return { data: thread, error: null };
}

export async function updateThread(
  id: string,
  data: { title?: string; description?: string }
) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const updateData: Record<string, unknown> = {};
  if (data.title !== undefined) updateData.title = data.title;
  if (data.description !== undefined)
    updateData.description = data.description || null;

  const { data: thread, error } = await supabase
    .from("threads")
    .update(updateData)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("friend_id")
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/friends/${thread.friend_id}`);
  revalidatePath(`/friends/${thread.friend_id}/threads`);
  revalidatePath("/threads");

  return { success: true };
}

export async function resolveThread(id: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { data: thread, error } = await supabase
    .from("threads")
    .update({
      status: "resolved" as const,
      resolved_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("friend_id")
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/friends/${thread.friend_id}`);
  revalidatePath(`/friends/${thread.friend_id}/threads`);
  revalidatePath("/threads");

  return { success: true };
}

export async function reopenThread(id: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { data: thread, error } = await supabase
    .from("threads")
    .update({
      status: "open" as const,
      resolved_at: null,
    })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("friend_id")
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/friends/${thread.friend_id}`);
  revalidatePath(`/friends/${thread.friend_id}/threads`);
  revalidatePath("/threads");

  return { success: true };
}

export async function deleteThread(id: string, friendId: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { error } = await supabase
    .from("threads")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/friends/${friendId}`);
  revalidatePath(`/friends/${friendId}/threads`);
  revalidatePath("/threads");

  return { success: true };
}

export async function addThreadUpdate(formData: ThreadUpdateFormData) {
  const parsed = threadUpdateSchema.safeParse(formData);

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

  // Verify the thread belongs to the user
  const { data: thread, error: threadError } = await supabase
    .from("threads")
    .select("id, friend_id")
    .eq("id", data.thread_id)
    .eq("user_id", user.id)
    .single();

  if (threadError || !thread) {
    return { data: null, error: "Thread not found" };
  }

  const { data: update, error } = await supabase
    .from("thread_updates")
    .insert({
      thread_id: data.thread_id,
      note: data.note,
      interaction_id: data.interaction_id || null,
    })
    .select()
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  revalidatePath(`/friends/${thread.friend_id}`);
  revalidatePath(`/friends/${thread.friend_id}/threads`);
  revalidatePath("/threads");

  return { data: update, error: null };
}
