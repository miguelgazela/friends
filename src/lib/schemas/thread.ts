import { z } from "zod";

export const threadSchema = z.object({
  friend_id: z.string().uuid(),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional().default(""),
});

export const threadUpdateSchema = z.object({
  thread_id: z.string().uuid(),
  note: z.string().min(1, "Note is required"),
  interaction_id: z.string().uuid().optional(),
});

export type ThreadFormData = z.infer<typeof threadSchema>;
export type ThreadUpdateFormData = z.infer<typeof threadUpdateSchema>;
