"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Loader2 } from "lucide-react";
import {
  updateCircle,
  deleteCircle,
} from "@/lib/actions/circles";
import type { CircleFormData } from "@/lib/schemas/circle";
import type { Circle } from "@/lib/queries/circles";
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

interface CircleActionsProps {
  circle: Circle;
}

export function CircleActions({ circle }: CircleActionsProps) {
  return (
    <div className="flex items-center gap-2">
      <EditCircleDialog circle={circle} />
      <DeleteCircleButton circleId={circle.id} />
    </div>
  );
}

function EditCircleDialog({ circle }: { circle: Circle }) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(data: CircleFormData) {
    setIsLoading(true);
    try {
      const result = await updateCircle(circle.id, data);
      if (!("error" in result) || !result.error) {
        setOpen(false);
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Pencil className="mr-2 h-3.5 w-3.5" />
          Edit
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Circle</DialogTitle>
          <DialogDescription>
            Update this circle&apos;s details.
          </DialogDescription>
        </DialogHeader>
        <CircleForm
          onSubmit={handleSubmit}
          isLoading={isLoading}
          defaultValues={{
            name: circle.name,
            color: circle.color || "#f59e0b",
            description: circle.description || "",
          }}
          submitLabel="Save Changes"
        />
      </DialogContent>
    </Dialog>
  );
}

function DeleteCircleButton({ circleId }: { circleId: string }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this circle? Friends in this circle will not be deleted.")) {
      return;
    }

    setIsDeleting(true);
    try {
      const result = await deleteCircle(circleId);
      if (!result.error) {
        router.push("/circles");
      }
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleDelete}
      disabled={isDeleting}
      className="text-destructive hover:text-destructive"
    >
      {isDeleting ? (
        <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
      ) : (
        <Trash2 className="mr-2 h-3.5 w-3.5" />
      )}
      Delete
    </Button>
  );
}
