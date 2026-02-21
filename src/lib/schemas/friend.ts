import { z } from "zod";

export const friendSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().optional().default(""),
  nickname: z.string().optional().default(""),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional().default(""),
  birthday: z.string().optional().default(""), // date string yyyy-mm-dd or empty
  location: z.string().optional().default(""),
  company: z.string().optional().default(""),
  job_title: z.string().optional().default(""),
  how_we_met: z.string().optional().default(""),
  family_details: z.string().optional().default(""),
  interests: z.array(z.string()).optional().default([]),
  food_preferences: z.string().optional().default(""),
  notes: z.string().optional().default(""),
  desired_contact_frequency_days: z.number().min(1).max(365).default(30),
});

export type FriendFormData = z.infer<typeof friendSchema>;
