"use client";

import { useState } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { Check, RotateCcw, Loader2, GitBranch } from "lucide-react";
import { resolveThread, reopenThread } from "@/lib/actions/threads";
import type { Thread } from "@/lib/queries/threads";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface ThreadListProps {
  threads: Thread[];
  friendId: string;
}

export function ThreadList({ threads, friendId }: ThreadListProps) {
  const openThreads = threads.filter((t) => t.status === "open");
  const resolvedThreads = threads.filter((t) => t.status === "resolved");

  if (threads.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="rounded-full bg-amber-50 p-3 mb-3">
          <GitBranch className="h-6 w-6 text-amber-500" />
        </div>
        <h3 className="font-semibold text-foreground mb-1">No threads yet</h3>
        <p className="text-sm text-muted-foreground max-w-sm">
          Track ongoing storylines in your friend&apos;s life -- job searches,
          moves, health journeys, and more.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Open Threads */}
      {openThreads.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Open ({openThreads.length})
          </h3>
          {openThreads.map((thread) => (
            <ThreadCard
              key={thread.id}
              thread={thread}
              friendId={friendId}
            />
          ))}
        </div>
      )}

      {/* Resolved Threads */}
      {resolvedThreads.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Resolved ({resolvedThreads.length})
          </h3>
          {resolvedThreads.map((thread) => (
            <ThreadCard
              key={thread.id}
              thread={thread}
              friendId={friendId}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ThreadCard({
  thread,
  friendId,
}: {
  thread: Thread;
  friendId: string;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const isOpen = thread.status === "open";

  async function handleToggleStatus(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsLoading(true);
    try {
      if (isOpen) {
        await resolveThread(thread.id);
      } else {
        await reopenThread(thread.id);
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Link href={`/friends/${friendId}/threads/${thread.id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-medium text-foreground truncate">
                  {thread.title}
                </h4>
                <Badge
                  className={
                    isOpen
                      ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                      : "bg-gray-100 text-gray-600 border-gray-200"
                  }
                >
                  {isOpen ? "Open" : "Resolved"}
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
            <Button
              variant="outline"
              size="sm"
              onClick={handleToggleStatus}
              disabled={isLoading}
              className="shrink-0"
            >
              {isLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : isOpen ? (
                <>
                  <Check className="mr-1.5 h-3.5 w-3.5" />
                  Resolve
                </>
              ) : (
                <>
                  <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                  Reopen
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
