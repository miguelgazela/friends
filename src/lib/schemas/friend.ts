import { z } from "zod";

export const relationshipTypes = [
  { value: "friend", label: "Friend", icon: "Users" },
  { value: "partner", label: "Partner", icon: "Heart" },
  { value: "family", label: "Family", icon: "Home" },
] as const;

export const familyRoles = [
  { value: "parent", label: "Parent" },
  { value: "sibling", label: "Sibling" },
  { value: "child", label: "Child" },
  { value: "cousin", label: "Cousin" },
  { value: "grandparent", label: "Grandparent" },
  { value: "grandchild", label: "Grandchild" },
  { value: "aunt_uncle", label: "Aunt/Uncle" },
  { value: "niece_nephew", label: "Niece/Nephew" },
  { value: "in_law", label: "In-Law" },
  { value: "other", label: "Other" },
] as const;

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
  relationship_type: z.enum(["friend", "partner", "family"]).default("friend"),
  anniversary: z.string().optional().default(""),
  family_role: z.string().optional().default(""),
});

export type FriendFormData = z.infer<typeof friendSchema>;
