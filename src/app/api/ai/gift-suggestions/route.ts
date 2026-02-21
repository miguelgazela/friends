import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAIProvider } from "@/lib/ai/provider";
import { buildGiftSuggestionPrompt } from "@/lib/ai/prompts";

interface GiftSuggestion {
  title: string;
  reason: string;
  priceRange: "budget" | "moderate" | "splurge";
}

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

    const { friendId, occasion } = await request.json();

    if (!friendId) {
      return NextResponse.json(
        { error: "friendId is required" },
        { status: 400 }
      );
    }

    // Check AI availability
    const provider = getAIProvider();
    const available = await provider.isAvailable();

    if (!available) {
      return NextResponse.json(
        {
          error:
            "AI service is unavailable. Please start Ollama to enable gift suggestions.",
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

    // Build prompt and get completion
    const messages = buildGiftSuggestionPrompt(
      {
        firstName: friend.first_name,
        lastName: friend.last_name ?? undefined,
        interests: friend.interests ?? undefined,
        foodPreferences: friend.food_preferences ?? undefined,
        jobTitle: friend.job_title ?? undefined,
      },
      occasion
    );

    const response = await provider.complete(messages);

    // Parse the JSON response from the AI
    let suggestions: GiftSuggestion[];
    try {
      // Try to extract JSON array from the response
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        throw new Error("No JSON array found in response");
      }
      suggestions = JSON.parse(jsonMatch[0]);

      // Validate the structure
      if (!Array.isArray(suggestions)) {
        throw new Error("Response is not an array");
      }

      suggestions = suggestions.map((s) => ({
        title: String(s.title || ""),
        reason: String(s.reason || ""),
        priceRange:
          s.priceRange === "budget" ||
          s.priceRange === "moderate" ||
          s.priceRange === "splurge"
            ? s.priceRange
            : "moderate",
      }));
    } catch {
      console.error("Failed to parse AI response:", response);
      return NextResponse.json(
        {
          error: "Failed to parse AI response. Please try again.",
          raw: response,
        },
        { status: 422 }
      );
    }

    return NextResponse.json({ suggestions });
  } catch (error) {
    console.error("Gift suggestions API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
