"use client";

import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { circleSchema, type CircleFormData } from "@/lib/schemas/circle";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface CircleFormProps {
  onSubmit: (data: CircleFormData) => Promise<void>;
  isLoading?: boolean;
  defaultValues?: Partial<CircleFormData>;
  submitLabel?: string;
}

export function CircleForm({
  onSubmit,
  isLoading = false,
  defaultValues,
  submitLabel = "Create Circle",
}: CircleFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CircleFormData>({
    resolver: zodResolver(circleSchema) as Resolver<CircleFormData>,
    defaultValues: {
      name: defaultValues?.name ?? "",
      color: defaultValues?.color ?? "#f59e0b",
      description: defaultValues?.description ?? "",
    },
  });

  const colorValue = watch("color");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="circle-name">
          Name <span className="text-destructive">*</span>
        </Label>
        <Input
          id="circle-name"
          placeholder="e.g., College Friends, Book Club, Work..."
          {...register("name")}
        />
        {errors.name && (
          <p className="text-sm text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="circle-color">Color</Label>
        <div className="flex items-center gap-3">
          <input
            id="circle-color"
            type="color"
            className="h-10 w-14 cursor-pointer rounded-md border border-input bg-background p-1"
            value={colorValue || "#f59e0b"}
            onChange={(e) => setValue("color", e.target.value)}
          />
          <Input
            placeholder="#f59e0b"
            className="flex-1"
            {...register("color")}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="circle-description">Description</Label>
        <Textarea
          id="circle-description"
          placeholder="What connects these people?"
          className="min-h-[60px]"
          {...register("description")}
        />
        {errors.description && (
          <p className="text-sm text-destructive">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={isLoading}
          className="bg-amber-600 hover:bg-amber-700 text-white"
        >
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
