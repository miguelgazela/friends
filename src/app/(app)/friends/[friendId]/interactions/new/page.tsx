import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getFriendById } from "@/lib/queries/friends";
import { Button } from "@/components/ui/button";
import { InteractionFormClient } from "@/components/interactions/interaction-form-client";

interface NewInteractionPageProps {
  params: Promise<{ friendId: string }>;
}

export default async function NewInteractionPage({
  params,
}: NewInteractionPageProps) {
  const { friendId } = await params;
  const { data: friend, error } = await getFriendById(friendId);

  if (!friend || error) {
    notFound();
  }

  const friendName = `${friend.first_name}${friend.last_name ? ` ${friend.last_name}` : ""}`;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/friends/${friendId}`}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Log Interaction with {friendName}
          </h1>
          <p className="text-sm text-muted-foreground">
            Quick-log what happened -- takes less than a minute.
          </p>
        </div>
      </div>

      <InteractionFormClient friendId={friendId} friendRelationshipType={friend.relationship_type} />
    </div>
  );
}
