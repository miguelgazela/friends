import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { BriefingView } from "@/components/ai/briefing-view";

interface BriefingPageProps {
  params: Promise<{ friendId: string }>;
}

export default async function BriefingPage({ params }: BriefingPageProps) {
  const { friendId } = await params;
  const supabase = createClient();

  // Authenticate user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    notFound();
  }

  // Fetch friend data
  const { data: friend, error: friendError } = await supabase
    .from("friends")
    .select("*")
    .eq("id", friendId)
    .eq("user_id", user.id)
    .single();

  if (friendError || !friend) {
    notFound();
  }

  // Check for cached briefing
  const { data: cachedBriefing } = await supabase
    .from("briefings")
    .select("*")
    .eq("friend_id", friendId)
    .eq("user_id", user.id)
    .order("generated_at", { ascending: false })
    .limit(1)
    .single();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Back button */}
      <Button variant="ghost" size="sm" asChild>
        <Link href={`/friends/${friendId}`}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to {friend.first_name}
        </Link>
      </Button>

      {/* Page header */}
      <div className="flex items-center gap-3">
        <div className="rounded-full bg-amber-50 p-2">
          <Sparkles className="h-5 w-5 text-amber-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Briefing for {friend.first_name}
          </h1>
          <p className="text-sm text-muted-foreground">
            AI-powered summary to prepare you for catching up
          </p>
        </div>
      </div>

      {/* Briefing content */}
      <BriefingView
        friendId={friendId}
        friendName={friend.first_name}
        cachedBriefing={cachedBriefing?.content ?? undefined}
        isStale={cachedBriefing?.stale ?? undefined}
      />
    </div>
  );
}
