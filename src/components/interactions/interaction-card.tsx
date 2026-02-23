"use client";

import Link from "next/link";
import { format } from "date-fns";
import {
  Coffee,
  UtensilsCrossed,
  Wine,
  Phone,
  Video,
  MessageSquare,
  Share2,
  Activity,
  MoreHorizontal,
  Heart,
  Home,
  HandshakeIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { moodOptions } from "@/lib/schemas/interaction";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  coffee: Coffee,
  dinner: UtensilsCrossed,
  drinks: Wine,
  call: Phone,
  video_call: Video,
  text: MessageSquare,
  social_media: Share2,
  activity: Activity,
  date_night: Heart,
  family_gathering: Home,
  other: MoreHorizontal,
};

const typeLabels: Record<string, string> = {
  coffee: "Coffee",
  dinner: "Dinner",
  drinks: "Drinks",
  call: "Call",
  video_call: "Video Call",
  text: "Text",
  social_media: "Social Media",
  activity: "Activity",
  date_night: "Date Night",
  family_gathering: "Family Gathering",
  other: "Other",
};

const typeBadgeClasses: Record<string, string> = {
  coffee: "bg-amber-100 text-amber-800",
  dinner: "bg-orange-100 text-orange-800",
  drinks: "bg-purple-100 text-purple-800",
  call: "bg-blue-100 text-blue-800",
  video_call: "bg-indigo-100 text-indigo-800",
  text: "bg-green-100 text-green-800",
  social_media: "bg-pink-100 text-pink-800",
  activity: "bg-teal-100 text-teal-800",
  date_night: "bg-rose-100 text-rose-800",
  family_gathering: "bg-sky-100 text-sky-800",
  other: "bg-gray-100 text-gray-800",
};

interface InteractionCardProps {
  interaction: {
    id: string;
    type: string;
    date: string;
    notes: string | null;
    mood: string | null;
    promises: unknown;
    friend_id: string;
    friend?: {
      id: string;
      first_name: string;
      last_name: string | null;
    };
  };
  showFriendName?: boolean;
}

export function InteractionCard({
  interaction,
  showFriendName = false,
}: InteractionCardProps) {
  const Icon = iconMap[interaction.type] || MoreHorizontal;
  const moodEmoji = interaction.mood
    ? moodOptions.find((m) => m.value === interaction.mood)?.emoji
    : null;
  const promises = (interaction.promises as Array<{
    text: string;
    fulfilled: boolean;
  }>) || [];
  const promiseCount = promises.length;
  const friendName = interaction.friend
    ? `${interaction.friend.first_name}${interaction.friend.last_name ? ` ${interaction.friend.last_name}` : ""}`
    : "";

  return (
    <Link href={`/friends/${interaction.friend_id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            {/* Type Icon */}
            <div
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                typeBadgeClasses[interaction.type] || typeBadgeClasses.other
              )}
            >
              <Icon className="h-5 w-5" />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge
                  className={cn(
                    typeBadgeClasses[interaction.type] ||
                      typeBadgeClasses.other
                  )}
                >
                  {typeLabels[interaction.type] || interaction.type}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  {format(new Date(interaction.date), "MMM d, yyyy")}
                </span>
                {moodEmoji && <span className="text-sm">{moodEmoji}</span>}
                {promiseCount > 0 && (
                  <Badge
                    variant="outline"
                    className="text-xs gap-1"
                  >
                    <HandshakeIcon className="h-3 w-3" />
                    {promiseCount}
                  </Badge>
                )}
              </div>

              {showFriendName && friendName && (
                <p className="text-sm font-medium text-foreground mt-0.5">
                  with {friendName}
                </p>
              )}

              {interaction.notes && (
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                  {interaction.notes}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
