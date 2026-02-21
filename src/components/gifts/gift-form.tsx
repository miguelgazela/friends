"use client";

import { useForm, Controller, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { giftSchema, type GiftFormData } from "@/lib/schemas/gift";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface GiftFormProps {
  friendId: string;
  onSubmit: (data: GiftFormData) => Promise<void>;
  isLoading?: boolean;
}

export function GiftForm({
  friendId,
  onSubmit,
  isLoading = false,
}: GiftFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<GiftFormData>({
    resolver: zodResolver(giftSchema) as Resolver<GiftFormData>,
    defaultValues: {
      friend_id: friendId,
      title: "",
      url: "",
      price_range: undefined,
      occasion: "",
      notes: "",
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <input type="hidden" {...register("friend_id")} />

      <div className="space-y-2">
        <Label htmlFor="gift-title">
          Title <span className="text-destructive">*</span>
        </Label>
        <Input
          id="gift-title"
          placeholder="e.g., Kindle Paperwhite, Cooking class voucher..."
          {...register("title")}
        />
        {errors.title && (
          <p className="text-sm text-destructive">{errors.title.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="gift-url">URL</Label>
        <Input
          id="gift-url"
          type="url"
          placeholder="https://..."
          {...register("url")}
        />
        {errors.url && (
          <p className="text-sm text-destructive">{errors.url.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Price Range</Label>
          <Controller
            name="price_range"
            control={control}
            render={({ field }) => (
              <Select
                value={field.value ?? ""}
                onValueChange={(value) =>
                  field.onChange(value === "" ? undefined : value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="budget">Budget</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="splurge">Splurge</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="gift-occasion">Occasion</Label>
          <Input
            id="gift-occasion"
            placeholder="e.g., Birthday, Christmas..."
            {...register("occasion")}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="gift-notes">Notes</Label>
        <Textarea
          id="gift-notes"
          placeholder="Any extra details..."
          className="min-h-[60px]"
          {...register("notes")}
        />
      </div>

      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={isLoading}
          className="bg-amber-600 hover:bg-amber-700 text-white"
        >
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Add Gift Idea
        </Button>
      </div>
    </form>
  );
}
