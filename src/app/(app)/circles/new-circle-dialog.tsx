"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { createCircle } from "@/lib/actions/circles";
import type { CircleFormData } from "@/lib/schemas/circle";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CircleForm } from "@/components/circles/circle-form";

export function NewCircleDialog() {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(data: CircleFormData) {
    setIsLoading(true);
    try {
      const result = await createCircle(data);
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
          New Circle
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a New Circle</DialogTitle>
          <DialogDescription>
            Group your friends into circles to organize your relationships.
          </DialogDescription>
        </DialogHeader>
        <CircleForm onSubmit={handleSubmit} isLoading={isLoading} />
      </DialogContent>
    </Dialog>
  );
}
