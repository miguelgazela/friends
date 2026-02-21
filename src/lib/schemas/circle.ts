import { z } from "zod";

export const circleSchema = z.object({
  name: z.string().min(1, "Name is required"),
  color: z.string().default("#f59e0b"),
  description: z.string().optional().default(""),
});

export type CircleFormData = z.infer<typeof circleSchema>;
