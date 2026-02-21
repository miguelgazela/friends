import Link from "next/link";
import { Plus, MessageSquarePlus } from "lucide-react";
import { getRecentInteractions } from "@/lib/queries/interactions";
import { Button } from "@/components/ui/button";
import { InteractionCard } from "@/components/interactions/interaction-card";

export default async function InteractionsPage() {
  const { data: interactions, error } = await getRecentInteractions(50);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Interactions</h1>
          <p className="text-sm text-muted-foreground">
            Your recent interactions across all friends.
          </p>
        </div>
        <Button asChild className="bg-amber-600 hover:bg-amber-700 text-white">
          <Link href="/interactions/new">
            <Plus className="mr-2 h-4 w-4" />
            Log Interaction
          </Link>
        </Button>
      </div>

      {/* Interaction List */}
      {error && (
        <p className="text-sm text-destructive">
          Failed to load interactions: {error}
        </p>
      )}

      {interactions && interactions.length > 0 ? (
        <div className="space-y-3">
          {interactions.map((interaction) => (
            <InteractionCard
              key={interaction.id}
              interaction={interaction}
              showFriendName
            />
          ))}
        </div>
      ) : (
        !error && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="rounded-full bg-amber-50 p-4 mb-4">
              <MessageSquarePlus className="h-8 w-8 text-amber-500" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-1">
              No interactions yet
            </h3>
            <p className="text-sm text-muted-foreground mb-4 max-w-md">
              Start logging your interactions with friends to build a timeline
              of your relationships.
            </p>
            <Button asChild className="bg-amber-600 hover:bg-amber-700 text-white">
              <Link href="/interactions/new">
                <Plus className="mr-2 h-4 w-4" />
                Log Your First Interaction
              </Link>
            </Button>
          </div>
        )
      )}
    </div>
  );
}
