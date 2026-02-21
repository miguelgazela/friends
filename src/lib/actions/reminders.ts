"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { reminderSchema, type ReminderFormData } from "@/lib/schemas/reminder";
import { addDays } from "date-fns";

export async function createReminder(formData: ReminderFormData) {
  const parsed = reminderSchema.safeParse(formData);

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

  const { data: reminder, error } = await supabase
    .from("reminders")
    .insert({
      user_id: user.id,
      friend_id: data.friend_id || null,
      type: data.type,
      title: data.title,
      description: data.description || null,
      due_at: data.due_at,
    })
    .select()
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  revalidatePath("/reminders");
  revalidatePath("/dashboard");

  return { data: reminder, error: null };
}

export async function dismissReminder(id: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { error } = await supabase
    .from("reminders")
    .update({ status: "dismissed" })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/reminders");
  revalidatePath("/dashboard");

  return { success: true };
}

export async function snoozeReminder(id: string, days: number) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const snoozedUntil = addDays(new Date(), days).toISOString();

  const { error } = await supabase
    .from("reminders")
    .update({
      status: "snoozed",
      snoozed_until: snoozedUntil,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/reminders");
  revalidatePath("/dashboard");

  return { success: true };
}

export async function actOnReminder(id: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { error } = await supabase
    .from("reminders")
    .update({ status: "acted" })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/reminders");
  revalidatePath("/dashboard");

  return { success: true };
}
