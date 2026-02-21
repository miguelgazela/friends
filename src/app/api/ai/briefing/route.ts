import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAIProvider } from "@/lib/ai/provider";
import { buildBriefingPrompt } from "@/lib/ai/prompts";
import type { Json } from "@/lib/database.types";

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();

    // Authenticate user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { friendId } = await request.json();

    if (!friendId) {
      return NextResponse.json(
        { error: "friendId is required" },
        { status: 400 }
      );
    }

    // Check for cached non-stale briefing
    const { data: cachedBriefing } = await supabase
      .from("briefings")
      .select("*")
      .eq("friend_id", friendId)
      .eq("user_id", user.id)
      .eq("stale", false)
      .order("generated_at", { ascending: false })
      .limit(1)
      .single();

    if (cachedBriefing) {
      return NextResponse.json({
        content: cachedBriefing.content,
        generatedAt: cachedBriefing.generated_at,
        cached: true,
      });
    }

    // Check AI availability
    const provider = getAIProvider();
    const available = await provider.isAvailable();

    if (!available) {
      return NextResponse.json(
        {
          error:
            "AI service is unavailable. Please start Ollama to enable AI briefings.",
          code: "AI_UNAVAILABLE",
        },
        { status: 503 }
      );
    }

    // Fetch friend data
    const { data: friend, error: friendError } = await supabase
      .from("friends")
      .select("*")
      .eq("id", friendId)
      .eq("user_id", user.id)
      .single();

    if (friendError || !friend) {
      return NextResponse.json({ error: "Friend not found" }, { status: 404 });
    }

    // Fetch recent interactions
    const { data: interactions } = await supabase
      .from("interactions")
      .select("*")
      .eq("friend_id", friendId)
      .eq("user_id", user.id)
      .order("date", { ascending: false })
      .limit(20);

    // Fetch threads
    const { data: threads } = await supabase
      .from("threads")
      .select("*")
      .eq("friend_id", friendId)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    // Build prompt
    const messages = buildBriefingPrompt(
      {
        firstName: friend.first_name,
        lastName: friend.last_name ?? undefined,
        nickname: friend.nickname ?? undefined,
        birthday: friend.birthday ?? undefined,
        location: friend.location ?? undefined,
        company: friend.company ?? undefined,
        jobTitle: friend.job_title ?? undefined,
        howWeMet: friend.how_we_met ?? undefined,
        familyDetails: friend.family_details ?? undefined,
        interests: friend.interests ?? undefined,
        foodPreferences: friend.food_preferences ?? undefined,
      },
      (interactions ?? []).map((i) => ({
        type: i.type,
        date: i.date,
        notes: i.notes ?? undefined,
        mood: i.mood ?? undefined,
        promises: i.promises
          ? (i.promises as Json[] as { text: string; fulfilled: boolean }[])
          : undefined,
      })),
      (threads ?? []).map((t) => ({
        title: t.title,
        status: t.status,
        description: t.description ?? undefined,
      }))
    );

    // Stream the response
    const encoder = new TextEncoder();
    let fullContent = "";

    const stream = new ReadableStream({
      async start(controller) {
        try {
          const generator = provider.completeStream(messages);

          for await (const chunk of generator) {
            fullContent += chunk;
            controller.enqueue(encoder.encode(chunk));
          }

          controller.close();

          // Save the completed briefing to the database
          // Mark any existing briefings for this friend as stale
          await supabase
            .from("briefings")
            .update({ stale: true })
            .eq("friend_id", friendId)
            .eq("user_id", user.id);

          // Insert the new briefing
          await supabase.from("briefings").insert({
            user_id: user.id,
            friend_id: friendId,
            content: fullContent,
            stale: false,
            generated_at: new Date().toISOString(),
          });
        } catch (error) {
          const message =
            error instanceof Error ? error.message : "Stream error";
          controller.enqueue(encoder.encode(`\n\n[Error: ${message}]`));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
        "Cache-Control": "no-cache",
      },
    });
  } catch (error) {
    console.error("Briefing API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
