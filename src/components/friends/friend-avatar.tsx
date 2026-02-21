"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface FriendAvatarProps {
  firstName: string;
  lastName: string;
  avatarUrl?: string | null;
  size?: "sm" | "md" | "lg";
  driftStatus?: "green" | "amber" | "red";
}

const sizeClasses = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-16 w-16",
};

const textSizeClasses = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-lg",
};

const ringClasses = {
  green: "ring-2 ring-drift-green ring-offset-2 ring-offset-background",
  amber: "ring-2 ring-drift-amber ring-offset-2 ring-offset-background",
  red: "ring-2 ring-drift-red ring-offset-2 ring-offset-background",
};

export function FriendAvatar({
  firstName,
  lastName,
  avatarUrl,
  size = "md",
  driftStatus,
}: FriendAvatarProps) {
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

  return (
    <Avatar
      className={cn(
        sizeClasses[size],
        driftStatus && ringClasses[driftStatus]
      )}
    >
      {avatarUrl && <AvatarImage src={avatarUrl} alt={`${firstName} ${lastName}`} />}
      <AvatarFallback
        className={cn(
          "bg-amber-100 text-amber-700 font-medium",
          textSizeClasses[size]
        )}
      >
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}
