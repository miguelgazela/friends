"use client";

import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { createFriend } from "@/lib/actions/friends";
import { FriendForm } from "@/components/friends/friend-form";
import type { FriendFormData } from "@/lib/schemas/friend";

export function FriendFormClient() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  async function handleSubmit(data: FriendFormData) {
    setIsLoading(true);
    try {
      const result = await createFriend(data);
      if (result?.error) {
        toast({
          title: "Error",
          description: result.error,
          variant: "destructive",
        });
      }
      // On success, createFriend redirects automatically
    } catch {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <FriendForm
      onSubmit={handleSubmit}
      submitLabel="Add Person"
      isLoading={isLoading}
    />
  );
}
