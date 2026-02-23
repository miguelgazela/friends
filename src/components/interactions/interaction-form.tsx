"use client";

import { useForm, useFieldArray, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  interactionSchema,
  interactionTypes,
  partnerOnlyInteractionTypes,
  familyOnlyInteractionTypes,
  moodOptions,
  type InteractionFormData,
} from "@/lib/schemas/interaction";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Coffee,
  UtensilsCrossed,
  Wine,
  Phone,
  Video,
  MessageSquare,
  Share2,
  Activity,
  MoreHorizontal,
  Heart,
  Home,
  Loader2,
  Plus,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Coffee,
  UtensilsCrossed,
  Wine,
  Phone,
  Video,
  MessageSquare,
  Share2,
  Activity,
  MoreHorizontal,
  Heart,
  Home,
};

interface Friend {
  id: string;
  first_name: string;
  last_name: string | null;
  relationship_type?: string;
}

interface InteractionFormProps {
  friendId?: string;
  friendRelationshipType?: string;
  friends?: Friend[];
  onSubmit: (data: InteractionFormData) => Promise<void>;
  isLoading: boolean;
}

export function InteractionForm({
  friendId,
  friendRelationshipType,
  friends,
  onSubmit,
  isLoading,
}: InteractionFormProps) {
  const today = new Date().toISOString().split("T")[0];

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors },
  } = useForm<InteractionFormData>({
    resolver: zodResolver(interactionSchema) as Resolver<InteractionFormData>,
    defaultValues: {
      friend_id: friendId ?? "",
      type: "coffee",
      date: today,
      notes: "",
      mood: undefined,
      promises: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "promises",
  });

  const selectedType = watch("type");
  const selectedMood = watch("mood");
  const selectedFriendId = watch("friend_id");

  // Determine the relationship type of the selected friend
  const currentRelType =
    friendRelationshipType ??
    friends?.find((f) => f.id === selectedFriendId)?.relationship_type ??
    "friend";

  // Filter interaction types based on relationship
  const filteredInteractionTypes = interactionTypes.filter((type) => {
    if (partnerOnlyInteractionTypes.has(type.value)) {
      return currentRelType === "partner";
    }
    if (familyOnlyInteractionTypes.has(type.value)) {
      return currentRelType === "family";
    }
    return true;
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Friend Picker - only if no friendId provided */}
      {!friendId && friends && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Who?</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="friend_id">
                Person <span className="text-destructive">*</span>
              </Label>
              <select
                id="friend_id"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                {...register("friend_id")}
              >
                <option value="">Select a person...</option>
                {friends.map((friend) => (
                  <option key={friend.id} value={friend.id}>
                    {friend.first_name}
                    {friend.last_name ? ` ${friend.last_name}` : ""}
                  </option>
                ))}
              </select>
              {errors.friend_id && (
                <p className="text-sm text-destructive">
                  {errors.friend_id.message}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Interaction Type */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">What happened?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-2">
            {filteredInteractionTypes.map((type) => {
              const Icon = iconMap[type.icon];
              const isSelected = selectedType === type.value;
              return (
                <button
                  key={type.value}
                  type="button"
                  onClick={() =>
                    setValue("type", type.value, { shouldValidate: true })
                  }
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-lg border-2 p-3 transition-all",
                    "hover:border-amber-300 hover:bg-amber-50/50",
                    isSelected
                      ? "border-amber-500 bg-amber-50 text-amber-700"
                      : "border-muted bg-background text-muted-foreground"
                  )}
                >
                  {Icon && (
                    <Icon
                      className={cn(
                        "h-5 w-5",
                        isSelected ? "text-amber-600" : "text-muted-foreground"
                      )}
                    />
                  )}
                  <span className="text-xs font-medium">{type.label}</span>
                </button>
              );
            })}
          </div>
          {errors.type && (
            <p className="text-sm text-destructive mt-2">
              {errors.type.message}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Date */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">When?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="date">
              Date <span className="text-destructive">*</span>
            </Label>
            <Input id="date" type="date" {...register("date")} />
            {errors.date && (
              <p className="text-sm text-destructive">
                {errors.date.message}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Notes */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">What did you talk about?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Textarea
              id="notes"
              placeholder="Jot down the highlights, topics, or anything you want to remember..."
              className="min-h-[120px] text-base"
              {...register("notes")}
            />
            <p className="text-xs text-muted-foreground">
              Quick notes help you pick up where you left off next time.
            </p>
            {errors.notes && (
              <p className="text-sm text-destructive">
                {errors.notes.message}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Mood */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">How did it go?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            {moodOptions.map((mood) => {
              const isSelected = selectedMood === mood.value;
              return (
                <button
                  key={mood.value}
                  type="button"
                  onClick={() =>
                    setValue(
                      "mood",
                      isSelected ? undefined : mood.value,
                      { shouldValidate: true }
                    )
                  }
                  className={cn(
                    "flex flex-1 flex-col items-center gap-1 rounded-lg border-2 p-3 transition-all",
                    "hover:border-amber-300 hover:bg-amber-50/50",
                    isSelected
                      ? "border-amber-500 bg-amber-50"
                      : "border-muted bg-background"
                  )}
                >
                  <span className="text-2xl">{mood.emoji}</span>
                  <span
                    className={cn(
                      "text-xs font-medium",
                      isSelected
                        ? "text-amber-700"
                        : "text-muted-foreground"
                    )}
                  >
                    {mood.label}
                  </span>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Promises */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Any promises made?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-center gap-2">
              <Input
                placeholder="e.g., Send that book recommendation"
                {...register(`promises.${index}.text`)}
                className="flex-1"
              />
              <input
                type="hidden"
                {...register(`promises.${index}.fulfilled`)}
                value="false"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => remove(index)}
                className="shrink-0 text-muted-foreground hover:text-destructive"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ text: "", fulfilled: false })}
            className="w-full"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add a promise
          </Button>
          <p className="text-xs text-muted-foreground">
            Track things you said you&apos;d do, or things they mentioned.
          </p>
        </CardContent>
      </Card>

      {/* Submit */}
      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={isLoading}
          className="bg-amber-600 hover:bg-amber-700 text-white"
        >
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Log It
        </Button>
      </div>
    </form>
  );
}
