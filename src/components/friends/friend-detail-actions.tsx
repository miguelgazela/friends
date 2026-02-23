"use client";

import { useState } from "react";
import { MoreVertical, Archive, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { archiveFriend, deleteFriend } from "@/lib/actions/friends";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface FriendDetailActionsProps {
  friendId: string;
}

export function FriendDetailActions({ friendId }: FriendDetailActionsProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();

  async function handleArchive() {
    const result = await archiveFriend(friendId);
    if (result?.error) {
      toast({
        title: "Error",
        description: result.error,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Archived",
        description: "Person has been archived.",
      });
    }
  }

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this person? This action cannot be undone.")) {
      return;
    }
    setIsDeleting(true);
    try {
      const result = await deleteFriend(friendId);
      if (result?.error) {
        toast({
          title: "Error",
          description: result.error,
          variant: "destructive",
        });
      }
      // On success, deleteFriend redirects to /friends
    } catch {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <MoreVertical className="h-4 w-4" />
          <span className="sr-only">More actions</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handleArchive}>
          <Archive className="mr-2 h-4 w-4" />
          Archive
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleDelete}
          disabled={isDeleting}
          className="text-destructive focus:text-destructive"
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
