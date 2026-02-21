"use client";

import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { threadSchema, type ThreadFormData } from "@/lib/schemas/thread";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface ThreadFormProps {
  friendId: string;
  onSubmit: (data: ThreadFormData) => Promise<void>;
  isLoading?: boolean;
}

export function ThreadForm({ friendId, onSubmit, isLoading = false }: ThreadFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ThreadFormData>({
    resolver: zodResolver(threadSchema) as Resolver<ThreadFormData>,
    defaultValues: {
      friend_id: friendId,
      title: "",
      description: "",
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <input type="hidden" {...register("friend_id")} />

      <div className="space-y-2">
        <Label htmlFor="title">
          Title <span className="text-destructive">*</span>
        </Label>
        <Input
          id="title"
          placeholder="e.g., Job search at Google, Moving to Lisbon..."
          {...register("title")}
        />
        {errors.title && (
          <p className="text-sm text-destructive">{errors.title.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          placeholder="What's the story? Add some context..."
          className="min-h-[80px]"
          {...register("description")}
        />
        {errors.description && (
          <p className="text-sm text-destructive">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={isLoading}
          className="bg-amber-600 hover:bg-amber-700 text-white"
        >
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Create Thread
        </Button>
      </div>
    </form>
  );
}
