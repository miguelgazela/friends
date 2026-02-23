import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getFriends } from "@/lib/queries/friends";
import { Button } from "@/components/ui/button";
import { InteractionFormClient } from "@/components/interactions/interaction-form-client";

export default async function NewGlobalInteractionPage() {
  const { data: friends } = await getFriends();

  const friendsList = (friends ?? []).map((f) => ({
    id: f.id,
    first_name: f.first_name,
    last_name: f.last_name,
    relationship_type: f.relationship_type,
  }));

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/interactions">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Log an Interaction
          </h1>
          <p className="text-sm text-muted-foreground">
            Pick a person and quickly log what happened.
          </p>
        </div>
      </div>

      <InteractionFormClient friends={friendsList} />
    </div>
  );
}
