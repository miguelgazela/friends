import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { GitBranch } from "lucide-react";
import { getAllOpenThreads } from "@/lib/queries/threads";
import type { ThreadWithFriend } from "@/lib/queries/threads";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export default async function OpenThreadsPage() {
  const { data: threads, error } = await getAllOpenThreads();

  // Group threads by friend
  const threadsByFriend = new Map<
    string,
    { friendName: string; friendId: string; threads: ThreadWithFriend[] }
  >();

  if (threads) {
    for (const thread of threads) {
      const friend = thread.friend;
      const friendName = `${friend.first_name}${friend.last_name ? ` ${friend.last_name}` : ""}`;

      if (!threadsByFriend.has(friend.id)) {
        threadsByFriend.set(friend.id, {
          friendName,
          friendId: friend.id,
          threads: [],
        });
      }
      threadsByFriend.get(friend.id)!.threads.push(thread);
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Open Threads</h1>
        <p className="text-sm text-muted-foreground">
          Ongoing storylines across all your friends.
        </p>
      </div>

      {/* Error state */}
      {error && (
        <p className="text-sm text-destructive">
          Failed to load threads: {error}
        </p>
      )}

      {/* Thread groups by friend */}
      {threadsByFriend.size > 0 ? (
        <div className="space-y-8">
          {Array.from(threadsByFriend.values()).map((group) => (
            <div key={group.friendId} className="space-y-3">
              <h2 className="text-lg font-semibold text-foreground">
                <Link
                  href={`/friends/${group.friendId}`}
                  className="hover:text-amber-700 transition-colors"
                >
                  {group.friendName}
                </Link>
              </h2>
              {group.threads.map((thread) => (
                <Link
                  key={thread.id}
                  href={`/friends/${group.friendId}/threads/${thread.id}`}
                >
                  <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-medium text-foreground truncate">
                              {thread.title}
                            </h4>
                            <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">
                              Open
                            </Badge>
                          </div>
                          {thread.description && (
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                              {thread.description}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground mt-2">
                            Created{" "}
                            {formatDistanceToNow(new Date(thread.created_at), {
                              addSuffix: true,
                            })}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ))}
        </div>
      ) : (
        !error && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="rounded-full bg-amber-50 p-4 mb-4">
              <GitBranch className="h-8 w-8 text-amber-500" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-1">
              No open threads
            </h3>
            <p className="text-sm text-muted-foreground mb-4 max-w-md">
              When friends share what&apos;s going on in their lives, track it
              here.
            </p>
          </div>
        )
      )}
    </div>
  );
}
