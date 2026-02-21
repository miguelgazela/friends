"use client";

import { useState, useEffect } from "react";
import { Plus, Loader2, Check } from "lucide-react";
import {
  addFriendToCircle,
  removeFriendFromCircle,
} from "@/lib/actions/circles";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface Friend {
  id: string;
  first_name: string;
  last_name: string | null;
}

interface AddFriendDialogProps {
  circleId: string;
  currentMemberIds: string[];
}

export function AddFriendDialog({
  circleId,
  currentMemberIds,
}: AddFriendDialogProps) {
  const [open, setOpen] = useState(false);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [isLoadingFriends, setIsLoadingFriends] = useState(false);
  const [actioningId, setActioningId] = useState<string | null>(null);
  const [memberIds, setMemberIds] = useState<Set<string>>(
    new Set(currentMemberIds)
  );

  useEffect(() => {
    if (open) {
      setMemberIds(new Set(currentMemberIds));
      loadFriends();
    }
  }, [open, currentMemberIds]);

  async function loadFriends() {
    setIsLoadingFriends(true);
    try {
      const response = await fetch("/api/friends");
      if (response.ok) {
        const data = await response.json();
        setFriends(data.friends ?? []);
      }
    } catch {
      // Silently handle - the list will just be empty
    } finally {
      setIsLoadingFriends(false);
    }
  }

  async function handleToggle(friendId: string) {
    setActioningId(friendId);
    try {
      if (memberIds.has(friendId)) {
        const result = await removeFriendFromCircle(friendId, circleId);
        if (!result.error) {
          setMemberIds((prev) => {
            const next = new Set(prev);
            next.delete(friendId);
            return next;
          });
        }
      } else {
        const result = await addFriendToCircle(friendId, circleId);
        if (!result.error) {
          setMemberIds((prev) => new Set(prev).add(friendId));
        }
      }
    } finally {
      setActioningId(null);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Plus className="mr-2 h-3.5 w-3.5" />
          Add Friend
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Friends to Circle</DialogTitle>
          <DialogDescription>
            Select friends to add or remove from this circle.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[400px] overflow-y-auto space-y-1">
          {isLoadingFriends ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-amber-500" />
            </div>
          ) : friends.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No friends found. Add some friends first!
            </p>
          ) : (
            friends.map((friend) => {
              const isMember = memberIds.has(friend.id);
              const isActioning = actioningId === friend.id;

              return (
                <button
                  key={friend.id}
                  onClick={() => handleToggle(friend.id)}
                  disabled={isActioning}
                  className="w-full flex items-center justify-between rounded-lg px-3 py-2.5 text-left hover:bg-amber-50 transition-colors disabled:opacity-50"
                >
                  <span className="text-sm font-medium text-foreground">
                    {friend.first_name} {friend.last_name}
                  </span>
                  {isActioning ? (
                    <Loader2 className="h-4 w-4 animate-spin text-amber-500" />
                  ) : isMember ? (
                    <span className="flex items-center gap-1 text-xs text-amber-600">
                      <Check className="h-4 w-4" />
                      Added
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      Click to add
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
