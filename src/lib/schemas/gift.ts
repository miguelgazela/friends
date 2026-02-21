import { z } from "zod";

export const giftSchema = z.object({
  friend_id: z.string().uuid(),
  title: z.string().min(1, "Title is required"),
  url: z.string().url().optional().or(z.literal("")),
  price_range: z.enum(["budget", "moderate", "splurge"]).optional(),
  occasion: z.string().optional().default(""),
  notes: z.string().optional().default(""),
});

export type GiftFormData = z.infer<typeof giftSchema>;
