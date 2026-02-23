"use client";

import { useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  friendSchema,
  relationshipTypes,
  familyRoles,
  type FriendFormData,
} from "@/lib/schemas/friend";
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
import { Loader2, Users, Heart, Home } from "lucide-react";
import { cn } from "@/lib/utils";

const relationshipIconMap: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  Users,
  Heart,
  Home,
};

interface FriendFormProps {
  defaultValues?: Partial<FriendFormData>;
  onSubmit: (data: FriendFormData) => Promise<void>;
  submitLabel: string;
  isLoading: boolean;
}

export function FriendForm({
  defaultValues,
  onSubmit,
  submitLabel,
  isLoading,
}: FriendFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FriendFormData>({
    resolver: zodResolver(friendSchema) as Resolver<FriendFormData>,
    defaultValues: {
      first_name: defaultValues?.first_name ?? "",
      last_name: defaultValues?.last_name ?? "",
      nickname: defaultValues?.nickname ?? "",
      email: defaultValues?.email ?? "",
      phone: defaultValues?.phone ?? "",
      birthday: defaultValues?.birthday ?? "",
      location: defaultValues?.location ?? "",
      company: defaultValues?.company ?? "",
      job_title: defaultValues?.job_title ?? "",
      how_we_met: defaultValues?.how_we_met ?? "",
      family_details: defaultValues?.family_details ?? "",
      interests: defaultValues?.interests ?? [],
      food_preferences: defaultValues?.food_preferences ?? "",
      notes: defaultValues?.notes ?? "",
      desired_contact_frequency_days:
        defaultValues?.desired_contact_frequency_days ?? 30,
      relationship_type: defaultValues?.relationship_type ?? "friend",
      anniversary: defaultValues?.anniversary ?? "",
      family_role: defaultValues?.family_role ?? "",
    },
  });

  const [interestsText, setInterestsText] = useState(
    (defaultValues?.interests ?? []).join(", ")
  );
  const relationshipType = watch("relationship_type");

  function syncInterests(value: string) {
    const arr = value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setValue("interests", arr, { shouldValidate: true });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Relationship Type */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Relationship</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            {relationshipTypes.map((type) => {
              const Icon = relationshipIconMap[type.icon];
              const isSelected = relationshipType === type.value;
              return (
                <button
                  key={type.value}
                  type="button"
                  onClick={() =>
                    setValue("relationship_type", type.value, {
                      shouldValidate: true,
                    })
                  }
                  className={cn(
                    "flex flex-1 items-center justify-center gap-2 rounded-lg border-2 p-3 transition-all",
                    "hover:border-amber-300 hover:bg-amber-50/50",
                    isSelected
                      ? "border-amber-500 bg-amber-50 text-amber-700"
                      : "border-muted bg-background text-muted-foreground"
                  )}
                >
                  {Icon && (
                    <Icon
                      className={cn(
                        "h-4 w-4",
                        isSelected ? "text-amber-600" : "text-muted-foreground"
                      )}
                    />
                  )}
                  <span className="text-sm font-medium">{type.label}</span>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Basic Info</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="first_name">
                First Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="first_name"
                placeholder="First name"
                {...register("first_name")}
              />
              {errors.first_name && (
                <p className="text-sm text-destructive">
                  {errors.first_name.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="last_name">Last Name</Label>
              <Input
                id="last_name"
                placeholder="Last name"
                {...register("last_name")}
              />
              {errors.last_name && (
                <p className="text-sm text-destructive">
                  {errors.last_name.message}
                </p>
              )}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="nickname">Nickname</Label>
            <Input
              id="nickname"
              placeholder="Nickname or alias"
              {...register("nickname")}
            />
            {errors.nickname && (
              <p className="text-sm text-destructive">
                {errors.nickname.message}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Contact */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Contact</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="email@example.com"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-sm text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+1 (555) 000-0000"
                {...register("phone")}
              />
              {errors.phone && (
                <p className="text-sm text-destructive">
                  {errors.phone.message}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Personal */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Personal</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="birthday">Birthday</Label>
              <Input
                id="birthday"
                type="date"
                {...register("birthday")}
              />
              {errors.birthday && (
                <p className="text-sm text-destructive">
                  {errors.birthday.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                placeholder="City, Country"
                {...register("location")}
              />
              {errors.location && (
                <p className="text-sm text-destructive">
                  {errors.location.message}
                </p>
              )}
            </div>
          </div>

          {/* Anniversary - Partner only */}
          {relationshipType === "partner" && (
            <div className="space-y-2">
              <Label htmlFor="anniversary">Anniversary</Label>
              <Input
                id="anniversary"
                type="date"
                {...register("anniversary")}
              />
              {errors.anniversary && (
                <p className="text-sm text-destructive">
                  {errors.anniversary.message}
                </p>
              )}
            </div>
          )}

          {/* Family Role - Family only */}
          {relationshipType === "family" && (
            <div className="space-y-2">
              <Label htmlFor="family_role">Family Role</Label>
              <select
                id="family_role"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                {...register("family_role")}
              >
                <option value="">Select a role...</option>
                {familyRoles.map((role) => (
                  <option key={role.value} value={role.value}>
                    {role.label}
                  </option>
                ))}
              </select>
              {errors.family_role && (
                <p className="text-sm text-destructive">
                  {errors.family_role.message}
                </p>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="company">Company</Label>
              <Input
                id="company"
                placeholder="Where they work"
                {...register("company")}
              />
              {errors.company && (
                <p className="text-sm text-destructive">
                  {errors.company.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="job_title">Job Title</Label>
              <Input
                id="job_title"
                placeholder="Their role"
                {...register("job_title")}
              />
              {errors.job_title && (
                <p className="text-sm text-destructive">
                  {errors.job_title.message}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Story */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Story</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* How We Met - hide for family */}
          {relationshipType !== "family" && (
            <div className="space-y-2">
              <Label htmlFor="how_we_met">How You Met</Label>
              <Textarea
                id="how_we_met"
                placeholder="Where and when did you meet?"
                {...register("how_we_met")}
              />
              {errors.how_we_met && (
                <p className="text-sm text-destructive">
                  {errors.how_we_met.message}
                </p>
              )}
            </div>
          )}
          {/* Family Details - hide for family (they ARE family) */}
          {relationshipType !== "family" && (
            <div className="space-y-2">
              <Label htmlFor="family_details">Family Details</Label>
              <Textarea
                id="family_details"
                placeholder="Partner, kids, pets..."
                {...register("family_details")}
              />
              {errors.family_details && (
                <p className="text-sm text-destructive">
                  {errors.family_details.message}
                </p>
              )}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Anything else to remember..."
              {...register("notes")}
            />
            {errors.notes && (
              <p className="text-sm text-destructive">
                {errors.notes.message}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="food_preferences">Food Preferences</Label>
            <Input
              id="food_preferences"
              placeholder="Vegetarian, loves sushi, allergic to nuts..."
              {...register("food_preferences")}
            />
            {errors.food_preferences && (
              <p className="text-sm text-destructive">
                {errors.food_preferences.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="interests">Interests</Label>
            <Input
              id="interests"
              placeholder="hiking, photography, cooking (comma-separated)"
              value={interestsText}
              onChange={(e) => setInterestsText(e.target.value)}
              onBlur={(e) => syncInterests(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Separate interests with commas
            </p>
            {errors.interests && (
              <p className="text-sm text-destructive">
                {errors.interests.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="desired_contact_frequency_days">
              {relationshipType === "partner"
                ? "Special Occasion Frequency (days)"
                : "Contact Frequency (days)"}
            </Label>
            <Input
              id="desired_contact_frequency_days"
              type="number"
              min={1}
              max={365}
              placeholder={relationshipType === "partner" ? "90" : "30"}
              {...register("desired_contact_frequency_days", {
                valueAsNumber: true,
              })}
            />
            <p className="text-xs text-muted-foreground">
              {relationshipType === "partner"
                ? "How often you want to plan something special together (1-365 days)"
                : "How often you want to stay in touch (1-365 days)"}
            </p>
            {errors.desired_contact_frequency_days && (
              <p className="text-sm text-destructive">
                {errors.desired_contact_frequency_days.message}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
