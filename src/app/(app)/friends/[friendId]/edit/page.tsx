import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getFriendById } from "@/lib/queries/friends";
import { Button } from "@/components/ui/button";
import { FriendEditClient } from "@/components/friends/friend-edit-client";

interface EditFriendPageProps {
  params: Promise<{ friendId: string }>;
}

export default async function EditFriendPage({ params }: EditFriendPageProps) {
  const { friendId } = await params;
  const { data: friend, error } = await getFriendById(friendId);

  if (!friend || error) {
    notFound();
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/friends/${friend.id}`}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Edit {friend.first_name} {friend.last_name}
          </h1>
          <p className="text-sm text-muted-foreground">
            Update your friend&apos;s details.
          </p>
        </div>
      </div>

      <FriendEditClient friend={friend} />
    </div>
  );
}
