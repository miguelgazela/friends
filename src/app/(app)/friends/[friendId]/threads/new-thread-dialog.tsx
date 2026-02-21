"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { createThread } from "@/lib/actions/threads";
import type { ThreadFormData } from "@/lib/schemas/thread";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ThreadForm } from "@/components/threads/thread-form";

interface NewThreadDialogProps {
  friendId: string;
}

export function NewThreadDialog({ friendId }: NewThreadDialogProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(data: ThreadFormData) {
    setIsLoading(true);
    try {
      const result = await createThread(data);
      if (!result.error) {
        setOpen(false);
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-amber-600 hover:bg-amber-700 text-white">
          <Plus className="mr-2 h-4 w-4" />
          New Thread
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Start a New Thread</DialogTitle>
          <DialogDescription>
            Track an ongoing storyline or topic in your friend&apos;s life.
          </DialogDescription>
        </DialogHeader>
        <ThreadForm
          friendId={friendId}
          onSubmit={handleSubmit}
          isLoading={isLoading}
        />
      </DialogContent>
    </Dialog>
  );
}
