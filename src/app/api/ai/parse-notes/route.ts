import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAIProvider } from "@/lib/ai/provider";
import { buildNoteParsingPrompt } from "@/lib/ai/prompts";

interface ParsedNotes {
  topics: string[];
  promises: string[];
  threads: { title: string; description: string }[];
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

    const { notes } = await request.json();

    if (!notes || typeof notes !== "string" || notes.trim().length === 0) {
      return NextResponse.json(
        { error: "notes is required and must be a non-empty string" },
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
            "AI service is unavailable. Please start Ollama to enable smart note parsing.",
          code: "AI_UNAVAILABLE",
        },
        { status: 503 }
      );
    }

    // Build prompt and get completion
    const messages = buildNoteParsingPrompt(notes);
    const response = await provider.complete(messages);

    // Parse the JSON response from the AI
    let parsed: ParsedNotes;
    try {
      // Try to extract JSON from the response (the AI might wrap it in markdown code blocks)
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("No JSON found in response");
      }
      parsed = JSON.parse(jsonMatch[0]);

      // Validate the structure
      if (!Array.isArray(parsed.topics)) parsed.topics = [];
      if (!Array.isArray(parsed.promises)) parsed.promises = [];
      if (!Array.isArray(parsed.threads)) parsed.threads = [];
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

    return NextResponse.json({
      topics: parsed.topics,
      promises: parsed.promises,
      threads: parsed.threads,
    });
  } catch (error) {
    console.error("Parse notes API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
