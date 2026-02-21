import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import {
  differenceInDays,
  parseISO,
  getMonth,
  getDate,
  subDays,
  format,
} from "date-fns";
import { calculateDrift } from "@/lib/utils/drift";
import type { Database } from "@/lib/database.types";

// Use service role client for cron jobs (no user session)
function createServiceClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceClient();
  let birthdayRemindersCreated = 0;
  let driftRemindersCreated = 0;

  // Get all users' friends (non-archived)
  const { data: allFriends, error: friendsError } = await supabase
    .from("friends")
    .select("*")
    .is("archived_at", null);

  if (friendsError || !allFriends) {
    return NextResponse.json(
      { error: friendsError?.message || "Failed to fetch friends" },
      { status: 500 }
    );
  }

  const today = new Date();
  const currentYear = today.getFullYear();

  // --- Birthday Reminders ---
  // For each friend with a birthday in the next 7 days
  for (const friend of allFriends) {
    if (!friend.birthday) continue;

    const bday = parseISO(friend.birthday);
    let nextBirthday = new Date(currentYear, getMonth(bday), getDate(bday));

    // If birthday has passed this year, check next year
    if (nextBirthday < today) {
      nextBirthday = new Date(currentYear + 1, getMonth(bday), getDate(bday));
    }

    const daysUntil = differenceInDays(nextBirthday, today);

    if (daysUntil >= 0 && daysUntil <= 7) {
      // Check if a birthday reminder already exists for this friend this year
      const yearStart = new Date(currentYear, 0, 1).toISOString();
      const yearEnd = new Date(currentYear, 11, 31, 23, 59, 59).toISOString();

      const { data: existing } = await supabase
        .from("reminders")
        .select("id")
        .eq("friend_id", friend.id)
        .eq("user_id", friend.user_id)
        .eq("type", "birthday")
        .gte("created_at", yearStart)
        .lte("created_at", yearEnd)
        .limit(1);

      if (!existing || existing.length === 0) {
        const friendName = `${friend.first_name}${friend.last_name ? ` ${friend.last_name}` : ""}`;
        const title =
          daysUntil === 0
            ? `${friendName}'s birthday is today!`
            : `${friendName}'s birthday is in ${daysUntil} day${daysUntil === 1 ? "" : "s"}`;

        const { error: insertError } = await supabase
          .from("reminders")
          .insert({
            user_id: friend.user_id,
            friend_id: friend.id,
            type: "birthday",
            title,
            description: `${friendName} has a birthday on ${format(nextBirthday, "MMMM d")}.`,
            due_at: nextBirthday.toISOString(),
          });

        if (!insertError) {
          birthdayRemindersCreated++;
        }
      }
    }
  }

  // --- Drift Reminders ---
  // For each friend with red drift status, create a reminder if none exists in last 7 days
  for (const friend of allFriends) {
    const drift = calculateDrift(
      friend.last_interaction_at,
      friend.desired_contact_frequency_days
    );

    if (drift.status !== "red") continue;

    const sevenDaysAgo = subDays(today, 7).toISOString();

    const { data: existing } = await supabase
      .from("reminders")
      .select("id")
      .eq("friend_id", friend.id)
      .eq("user_id", friend.user_id)
      .eq("type", "drift")
      .gte("created_at", sevenDaysAgo)
      .limit(1);

    if (!existing || existing.length === 0) {
      const friendName = `${friend.first_name}${friend.last_name ? ` ${friend.last_name}` : ""}`;
      const daysSinceText =
        drift.daysSince !== null
          ? `It's been ${drift.daysSince} days since you last connected.`
          : "You haven't logged any interactions yet.";

      const { error: insertError } = await supabase.from("reminders").insert({
        user_id: friend.user_id,
        friend_id: friend.id,
        type: "drift",
        title: `Time to catch up with ${friendName}`,
        description: daysSinceText,
        due_at: today.toISOString(),
      });

      if (!insertError) {
        driftRemindersCreated++;
      }
    }
  }

  return NextResponse.json({
    success: true,
    birthdayRemindersCreated,
    driftRemindersCreated,
    totalCreated: birthdayRemindersCreated + driftRemindersCreated,
  });
}
