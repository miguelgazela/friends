import { Bell } from "lucide-react";
import { getPendingReminders } from "@/lib/queries/reminders";
import { ReminderCard } from "@/components/reminders/reminder-card";

export default async function RemindersPage() {
  const { data: reminders, error } = await getPendingReminders();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Reminders</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Stay on top of birthdays, catch-ups, and things you don&apos;t want to
          forget.
        </p>
      </div>

      {/* Error state */}
      {error && (
        <p className="text-sm text-destructive">
          Failed to load reminders: {error}
        </p>
      )}

      {/* Reminder List */}
      {reminders && reminders.length > 0 ? (
        <div className="space-y-3">
          {reminders.map((reminder) => (
            <ReminderCard key={reminder.id} reminder={reminder} />
          ))}
        </div>
      ) : (
        !error && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="rounded-full bg-amber-50 p-4 mb-4">
              <Bell className="h-8 w-8 text-amber-500" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-1">
              No pending reminders
            </h3>
            <p className="text-sm text-muted-foreground mb-4 max-w-md">
              We&apos;ll alert you about birthdays and friends you haven&apos;t
              seen in a while.
            </p>
          </div>
        )
      )}
    </div>
  );
}
