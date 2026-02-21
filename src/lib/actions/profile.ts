"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

interface UpdateProfileData {
  full_name?: string;
  timezone?: string;
  default_contact_frequency_days?: number;
}

export async function updateProfile(data: UpdateProfileData) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const updateData: Record<string, unknown> = {};

  if (data.full_name !== undefined) {
    updateData.full_name = data.full_name || null;
  }
  if (data.timezone !== undefined) {
    updateData.timezone = data.timezone || null;
  }
  if (data.default_contact_frequency_days !== undefined) {
    updateData.default_contact_frequency_days =
      data.default_contact_frequency_days;
  }

  const { error } = await supabase
    .from("profiles")
    .update(updateData)
    .eq("id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/settings");
  revalidatePath("/dashboard");

  return { success: true };
}
