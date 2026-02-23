"use client";

import { useTransition } from "react";
import Link from "next/link";
import { format, isPast, parseISO } from "date-fns";
import {
  Cake,
  AlertTriangle,
  Bell,
  Heart,
  X,
  Check,
  Clock,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import {
  dismissReminder,
  snoozeReminder,
  actOnReminder,
} from "@/lib/actions/reminders";

interface ReminderCardProps {
  reminder: {
    id: string;
    type: "birthday" | "drift" | "custom" | "anniversary";
    title: string;
    description: string | null;
    due_at: string;
    status: string;
    friend_id: string | null;
    friend: {
      id: string;
      first_name: string;
      last_name: string | null;
    } | null;
  };
}

const typeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  birthday: Cake,
  anniversary: Heart,
  drift: AlertTriangle,
  custom: Bell,
};

const typeBadgeClasses: Record<string, string> = {
  birthday: "bg-pink-100 text-pink-800 border-pink-200",
  anniversary: "bg-rose-100 text-rose-800 border-rose-200",
  drift: "bg-amber-100 text-amber-800 border-amber-200",
  custom: "bg-blue-100 text-blue-800 border-blue-200",
};

const typeLabels: Record<string, string> = {
  birthday: "Birthday",
  anniversary: "Anniversary",
  drift: "Catch up",
  custom: "Custom",
};

export function ReminderCard({ reminder }: ReminderCardProps) {
  const [isPending, startTransition] = useTransition();
  const Icon = typeIcons[reminder.type] || Bell;
  const isOverdue = isPast(parseISO(reminder.due_at));
  const friendName = reminder.friend
    ? `${reminder.friend.first_name}${reminder.friend.last_name ? ` ${reminder.friend.last_name}` : ""}`
    : null;

  function handleDismiss() {
    startTransition(async () => {
      await dismissReminder(reminder.id);
    });
  }

  function handleSnooze(days: number) {
    startTransition(async () => {
      await snoozeReminder(reminder.id, days);
    });
  }

  function handleDone() {
    startTransition(async () => {
      await actOnReminder(reminder.id);
    });
  }

  return (
    <Card
      className={cn(
        "transition-opacity",
        isPending && "opacity-50",
        isOverdue && "border-red-200 bg-red-50/30"
      )}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          {/* Type Icon */}
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
              reminder.type === "birthday" && "bg-pink-100",
              reminder.type === "anniversary" && "bg-rose-100",
              reminder.type === "drift" && "bg-amber-100",
              reminder.type === "custom" && "bg-blue-100"
            )}
          >
            <Icon
              className={cn(
                "h-5 w-5",
                reminder.type === "birthday" && "text-pink-700",
                reminder.type === "anniversary" && "text-rose-700",
                reminder.type === "drift" && "text-amber-700",
                reminder.type === "custom" && "text-blue-700"
              )}
            />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge className={typeBadgeClasses[reminder.type]}>
                {typeLabels[reminder.type]}
              </Badge>
              {isOverdue && (
                <Badge className="bg-red-100 text-red-800 border-red-200">
                  Overdue
                </Badge>
              )}
            </div>

            <h3 className="text-sm font-semibold text-foreground mt-1.5">
              {reminder.title}
            </h3>

            {reminder.description && (
              <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
                {reminder.description}
              </p>
            )}

            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              {friendName && reminder.friend && (
                <Link
                  href={`/friends/${reminder.friend.id}`}
                  className="text-xs text-amber-600 hover:text-amber-700 font-medium"
                >
                  {friendName}
                </Link>
              )}
              <span className="text-xs text-muted-foreground">
                Due {format(parseISO(reminder.due_at), "MMM d, yyyy")}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDone}
              disabled={isPending}
              className="h-8 w-8 p-0 text-green-600 hover:text-green-700 hover:bg-green-50"
              title="Mark as done"
            >
              <Check className="h-4 w-4" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={isPending}
                  className="h-8 w-8 p-0 text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                  title="Snooze"
                >
                  <Clock className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleSnooze(1)}>
                  Snooze 1 day
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleSnooze(3)}>
                  Snooze 3 days
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleSnooze(7)}>
                  Snooze 1 week
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleDismiss}
              disabled={isPending}
              className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive hover:bg-red-50"
              title="Dismiss"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
