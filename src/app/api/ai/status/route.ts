import { NextResponse } from "next/server";
import { getAIProvider } from "@/lib/ai/provider";

export async function GET() {
  try {
    const provider = getAIProvider();
    const available = await provider.isAvailable();

    return NextResponse.json({
      available,
      provider: provider.name,
    });
  } catch (error) {
    console.error("AI status check error:", error);
    return NextResponse.json({
      available: false,
      provider: "unknown",
    });
  }
}
