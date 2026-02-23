"use client";

import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { MapPin, Building2, Heart, Home } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FriendAvatar } from "@/components/friends/friend-avatar";
import type { Friend } from "@/lib/queries/friends";

interface FriendCardProps {
  friend: Friend;
}

function getDriftStatus(
  lastInteractionAt: string | null,
  desiredFrequencyDays: number
): "green" | "amber" | "red" {
  if (!lastInteractionAt) return "red";

  const lastInteraction = new Date(lastInteractionAt);
  const now = new Date();
  const daysSince = Math.floor(
    (now.getTime() - lastInteraction.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (daysSince <= desiredFrequencyDays) return "green";
  if (daysSince <= desiredFrequencyDays * 1.5) return "amber";
  return "red";
}

const driftLabels = {
  green: "On track",
  amber: "Drifting",
  red: "Overdue",
};

const driftBadgeClasses = {
  green: "bg-drift-green/10 text-drift-green border-drift-green/20",
  amber: "bg-drift-amber/10 text-drift-amber border-drift-amber/20",
  red: "bg-drift-red/10 text-drift-red border-drift-red/20",
};

export function FriendCard({ friend }: FriendCardProps) {
  const driftStatus = getDriftStatus(
    friend.last_interaction_at,
    friend.desired_contact_frequency_days
  );

  const lastSeenText = friend.last_interaction_at
    ? formatDistanceToNow(new Date(friend.last_interaction_at), {
        addSuffix: true,
      })
    : "Never";

  return (
    <Link href={`/friends/${friend.id}`}>
      <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer hover:border-amber-200">
        <div className="flex items-start gap-3">
          <FriendAvatar
            firstName={friend.first_name}
            lastName={friend.last_name || ""}
            avatarUrl={friend.avatar_url}
            size="md"
            driftStatus={driftStatus}
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold text-foreground truncate flex items-center gap-1.5">
                {friend.first_name} {friend.last_name}
                {friend.relationship_type === "partner" && (
                  <Heart className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                )}
                {friend.relationship_type === "family" && (
                  <Home className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                )}
              </h3>
              <Badge
                className={`shrink-0 text-[10px] ${driftBadgeClasses[driftStatus]}`}
              >
                {driftLabels[driftStatus]}
              </Badge>
            </div>

            <div className="mt-1 space-y-0.5">
              {friend.location && (
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {friend.location}
                </p>
              )}
              {friend.company && (
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Building2 className="h-3 w-3" />
                  {friend.company}
                  {friend.job_title ? ` - ${friend.job_title}` : ""}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                Last seen {lastSeenText}
              </p>
            </div>

            {friend.interests && friend.interests.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {friend.interests.slice(0, 3).map((interest) => (
                  <Badge
                    key={interest}
                    variant="secondary"
                    className="text-[10px] px-1.5 py-0"
                  >
                    {interest}
                  </Badge>
                ))}
                {friend.interests.length > 3 && (
                  <span className="text-[10px] text-muted-foreground">
                    +{friend.interests.length - 3} more
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}
