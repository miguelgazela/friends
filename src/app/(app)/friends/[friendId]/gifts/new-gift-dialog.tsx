"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { createGift } from "@/lib/actions/gifts";
import type { GiftFormData } from "@/lib/schemas/gift";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { GiftForm } from "@/components/gifts/gift-form";

interface NewGiftDialogProps {
  friendId: string;
}

export function NewGiftDialog({ friendId }: NewGiftDialogProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(data: GiftFormData) {
    setIsLoading(true);
    try {
      const result = await createGift(data);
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
          Add Gift Idea
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Gift Idea</DialogTitle>
          <DialogDescription>
            Save a gift idea so you&apos;re always prepared for special occasions.
          </DialogDescription>
        </DialogHeader>
        <GiftForm
          friendId={friendId}
          onSubmit={handleSubmit}
          isLoading={isLoading}
        />
      </DialogContent>
    </Dialog>
  );
}
