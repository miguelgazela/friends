"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format, formatDistanceToNow } from "date-fns";
import {
  Check,
  RotateCcw,
  Loader2,
  Trash2,
  Send,
  MessageSquare,
} from "lucide-react";
import {
  resolveThread,
  reopenThread,
  deleteThread,
  addThreadUpdate,
} from "@/lib/actions/threads";
import type { ThreadWithUpdates } from "@/lib/queries/threads";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";

interface ThreadDetailProps {
  thread: ThreadWithUpdates;
  friendId: string;
}

export function ThreadDetail({ thread, friendId }: ThreadDetailProps) {
  const router = useRouter();
  const [isStatusLoading, setIsStatusLoading] = useState(false);
  const [isDeleteLoading, setIsDeleteLoading] = useState(false);
  const [isUpdateLoading, setIsUpdateLoading] = useState(false);
  const [newNote, setNewNote] = useState("");

  const isOpen = thread.status === "open";

  async function handleToggleStatus() {
    setIsStatusLoading(true);
    try {
      if (isOpen) {
        await resolveThread(thread.id);
      } else {
        await reopenThread(thread.id);
      }
    } finally {
      setIsStatusLoading(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this thread?")) return;
    setIsDeleteLoading(true);
    try {
      await deleteThread(thread.id, friendId);
      router.push(`/friends/${friendId}/threads`);
    } finally {
      setIsDeleteLoading(false);
    }
  }

  async function handleAddUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!newNote.trim()) return;

    setIsUpdateLoading(true);
    try {
      const result = await addThreadUpdate({
        thread_id: thread.id,
        note: newNote.trim(),
      });
      if (!result.error) {
        setNewNote("");
      }
    } finally {
      setIsUpdateLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Thread Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <CardTitle className="text-xl">{thread.title}</CardTitle>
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
                <p className="text-sm text-muted-foreground mt-2">
                  {thread.description}
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-2">
                Created{" "}
                {format(new Date(thread.created_at), "MMM d, yyyy")}
                {thread.resolved_at && (
                  <>
                    {" "}
                    &middot; Resolved{" "}
                    {format(new Date(thread.resolved_at), "MMM d, yyyy")}
                  </>
                )}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={handleToggleStatus}
                disabled={isStatusLoading}
              >
                {isStatusLoading ? (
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
              <Button
                variant="outline"
                size="sm"
                onClick={handleDelete}
                disabled={isDeleteLoading}
                className="text-destructive hover:text-destructive"
              >
                {isDeleteLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Add Update Form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-amber-500" />
            Add an Update
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddUpdate} className="space-y-3">
            <Textarea
              placeholder="What's the latest on this thread?"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              className="min-h-[80px]"
            />
            <div className="flex justify-end">
              <Button
                type="submit"
                size="sm"
                disabled={isUpdateLoading || !newNote.trim()}
                className="bg-amber-600 hover:bg-amber-700 text-white"
              >
                {isUpdateLoading ? (
                  <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="mr-2 h-3.5 w-3.5" />
                )}
                Add Update
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Updates Timeline */}
      {thread.thread_updates.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Updates ({thread.thread_updates.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {thread.thread_updates.map((update, index) => (
                <div key={update.id}>
                  {index > 0 && <Separator className="mb-4" />}
                  <div className="space-y-1">
                    <p className="text-sm text-foreground whitespace-pre-wrap">
                      {update.note}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(update.created_at), {
                        addSuffix: true,
                      })}
                      {" "}
                      &middot;{" "}
                      {format(new Date(update.created_at), "MMM d, yyyy 'at' h:mm a")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty state for updates */}
      {thread.thread_updates.length === 0 && (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <p className="text-sm text-muted-foreground">
            No updates yet. Add one above to start tracking this thread.
          </p>
        </div>
      )}
    </div>
  );
}
