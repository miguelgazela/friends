import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getFriendById } from "@/lib/queries/friends";
import { getThreadById } from "@/lib/queries/threads";
import { Button } from "@/components/ui/button";
import { ThreadDetail } from "@/components/threads/thread-detail";

interface ThreadDetailPageProps {
  params: Promise<{ friendId: string; threadId: string }>;
}

export default async function ThreadDetailPage({
  params,
}: ThreadDetailPageProps) {
  const { friendId, threadId } = await params;

  const [{ data: friend }, { data: thread }] = await Promise.all([
    getFriendById(friendId),
    getThreadById(threadId),
  ]);

  if (!friend || !thread) {
    notFound();
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Back button */}
      <Button variant="ghost" size="sm" asChild>
        <Link href={`/friends/${friendId}/threads`}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to {friend.first_name}&apos;s Threads
        </Link>
      </Button>

      {/* Thread Detail */}
      <ThreadDetail thread={thread} friendId={friendId} />
    </div>
  );
}
