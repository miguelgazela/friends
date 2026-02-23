"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { createInteraction } from "@/lib/actions/interactions";
import { InteractionForm } from "@/components/interactions/interaction-form";
import type { InteractionFormData } from "@/lib/schemas/interaction";

interface Friend {
  id: string;
  first_name: string;
  last_name: string | null;
  relationship_type?: string;
}

interface InteractionFormClientProps {
  friendId?: string;
  friendRelationshipType?: string;
  friends?: Friend[];
}

export function InteractionFormClient({
  friendId,
  friendRelationshipType,
  friends,
}: InteractionFormClientProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  async function handleSubmit(data: InteractionFormData) {
    setIsLoading(true);
    try {
      const result = await createInteraction(data);
      if (result.error) {
        toast({
          title: "Error",
          description: result.error,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Interaction logged!",
          description: "Your interaction has been saved.",
        });
        if (friendId) {
          router.push(`/friends/${friendId}`);
        } else {
          router.push("/interactions");
        }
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
    <InteractionForm
      friendId={friendId}
      friendRelationshipType={friendRelationshipType}
      friends={friends}
      onSubmit={handleSubmit}
      isLoading={isLoading}
    />
  );
}
