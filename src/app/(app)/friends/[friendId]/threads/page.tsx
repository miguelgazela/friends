import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getFriendById } from "@/lib/queries/friends";
import { getThreadsByFriend } from "@/lib/queries/threads";
import { Button } from "@/components/ui/button";
import { ThreadList } from "@/components/threads/thread-list";
import { NewThreadDialog } from "./new-thread-dialog";

interface ThreadsPageProps {
  params: Promise<{ friendId: string }>;
}

export default async function FriendThreadsPage({ params }: ThreadsPageProps) {
  const { friendId } = await params;

  const [{ data: friend }, { data: threads }] = await Promise.all([
    getFriendById(friendId),
    getThreadsByFriend(friendId),
  ]);

  if (!friend) {
    notFound();
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Back button */}
      <Button variant="ghost" size="sm" asChild>
        <Link href={`/friends/${friendId}`}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to {friend.first_name}
        </Link>
      </Button>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Threads for {friend.first_name}
          </h1>
          <p className="text-sm text-muted-foreground">
            Ongoing storylines and topics in {friend.first_name}&apos;s life.
          </p>
        </div>
        <NewThreadDialog friendId={friendId} />
      </div>

      {/* Thread List */}
      <ThreadList threads={threads ?? []} friendId={friendId} />
    </div>
  );
}
