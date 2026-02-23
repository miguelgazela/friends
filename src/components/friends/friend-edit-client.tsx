"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { updateFriend } from "@/lib/actions/friends";
import { FriendForm } from "@/components/friends/friend-form";
import type { FriendFormData } from "@/lib/schemas/friend";
import type { Friend } from "@/lib/queries/friends";

interface FriendEditClientProps {
  friend: Friend;
}

export function FriendEditClient({ friend }: FriendEditClientProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const defaultValues: Partial<FriendFormData> = {
    first_name: friend.first_name,
    last_name: friend.last_name ?? "",
    nickname: friend.nickname ?? "",
    email: friend.email ?? "",
    phone: friend.phone ?? "",
    birthday: friend.birthday ?? "",
    location: friend.location ?? "",
    company: friend.company ?? "",
    job_title: friend.job_title ?? "",
    how_we_met: friend.how_we_met ?? "",
    family_details: friend.family_details ?? "",
    interests: friend.interests ?? [],
    food_preferences: friend.food_preferences ?? "",
    notes: friend.notes ?? "",
    desired_contact_frequency_days: friend.desired_contact_frequency_days,
    relationship_type: (friend.relationship_type as "friend" | "partner" | "family") ?? "friend",
    anniversary: friend.anniversary ?? "",
    family_role: friend.family_role ?? "",
  };

  async function handleSubmit(data: FriendFormData) {
    setIsLoading(true);
    try {
      const result = await updateFriend(friend.id, data);
      if (result?.error) {
        toast({
          title: "Error",
          description: result.error,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Success",
          description: "Person updated successfully.",
        });
        router.push(`/friends/${friend.id}`);
      }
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
      defaultValues={defaultValues}
      onSubmit={handleSubmit}
      submitLabel="Save Changes"
      isLoading={isLoading}
    />
  );
}
