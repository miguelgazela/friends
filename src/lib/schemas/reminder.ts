import { z } from "zod";

export const reminderSchema = z.object({
  friend_id: z.string().uuid().optional(),
  type: z.enum(["birthday", "drift", "custom"]),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional().default(""),
  due_at: z.string().min(1, "Due date is required"),
});

export type ReminderFormData = z.infer<typeof reminderSchema>;
