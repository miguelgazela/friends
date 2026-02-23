import { z } from "zod";

export const interactionTypes = [
  { value: "coffee", label: "Coffee", icon: "Coffee" },
  { value: "dinner", label: "Dinner", icon: "UtensilsCrossed" },
  { value: "drinks", label: "Drinks", icon: "Wine" },
  { value: "call", label: "Call", icon: "Phone" },
  { value: "video_call", label: "Video Call", icon: "Video" },
  { value: "text", label: "Text", icon: "MessageSquare" },
  { value: "social_media", label: "Social Media", icon: "Share2" },
  { value: "activity", label: "Activity", icon: "Activity" },
  { value: "date_night", label: "Date Night", icon: "Heart" },
  { value: "family_gathering", label: "Family Gathering", icon: "Home" },
  { value: "other", label: "Other", icon: "MoreHorizontal" },
] as const;

export const partnerOnlyInteractionTypes = new Set(["date_night"]);
export const familyOnlyInteractionTypes = new Set(["family_gathering"]);

export const moodOptions = [
  { value: "great", label: "Great", emoji: "\u{1F60A}" },
  { value: "good", label: "Good", emoji: "\u{1F642}" },
  { value: "neutral", label: "Neutral", emoji: "\u{1F610}" },
  { value: "difficult", label: "Difficult", emoji: "\u{1F614}" },
] as const;

export const interactionSchema = z.object({
  friend_id: z.string().uuid("Please select a person"),
  type: z.enum(["coffee", "dinner", "drinks", "call", "video_call", "text", "social_media", "activity", "date_night", "family_gathering", "other"]),
  date: z.string().min(1, "Date is required"),
  notes: z.string().optional().default(""),
  mood: z.enum(["great", "good", "neutral", "difficult"]).optional(),
  promises: z.array(z.object({ text: z.string(), fulfilled: z.boolean() })).optional().default([]),
});

export type InteractionFormData = z.infer<typeof interactionSchema>;
