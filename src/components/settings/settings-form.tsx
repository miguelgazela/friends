"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Loader2, CheckCircle2, XCircle, Cpu } from "lucide-react";
import { updateProfile } from "@/lib/actions/profile";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface SettingsFormProps {
  profile: {
    full_name: string;
    timezone: string;
    default_contact_frequency_days: number;
  };
}

interface FormValues {
  full_name: string;
  timezone: string;
  default_contact_frequency_days: number;
}

const TIMEZONES = [
  { value: "America/New_York", label: "Eastern Time (US)" },
  { value: "America/Chicago", label: "Central Time (US)" },
  { value: "America/Denver", label: "Mountain Time (US)" },
  { value: "America/Los_Angeles", label: "Pacific Time (US)" },
  { value: "America/Anchorage", label: "Alaska Time (US)" },
  { value: "Pacific/Honolulu", label: "Hawaii Time (US)" },
  { value: "America/Toronto", label: "Eastern Time (Canada)" },
  { value: "America/Sao_Paulo", label: "Brasilia Time" },
  { value: "Europe/London", label: "London (GMT/BST)" },
  { value: "Europe/Paris", label: "Central European Time" },
  { value: "Europe/Berlin", label: "Berlin (CET)" },
  { value: "Europe/Lisbon", label: "Lisbon (WET)" },
  { value: "Europe/Moscow", label: "Moscow Time" },
  { value: "Asia/Dubai", label: "Gulf Standard Time" },
  { value: "Asia/Kolkata", label: "India Standard Time" },
  { value: "Asia/Shanghai", label: "China Standard Time" },
  { value: "Asia/Tokyo", label: "Japan Standard Time" },
  { value: "Asia/Seoul", label: "Korea Standard Time" },
  { value: "Asia/Singapore", label: "Singapore Time" },
  { value: "Australia/Sydney", label: "Australian Eastern Time" },
  { value: "Pacific/Auckland", label: "New Zealand Time" },
];

export function SettingsForm({ profile }: SettingsFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [aiStatus, setAiStatus] = useState<{
    available: boolean;
    provider: string;
  } | null>(null);
  const [aiLoading, setAiLoading] = useState(true);
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
  } = useForm<FormValues>({
    defaultValues: {
      full_name: profile.full_name,
      timezone: profile.timezone,
      default_contact_frequency_days: profile.default_contact_frequency_days,
    },
  });

  const timezoneValue = watch("timezone");

  useEffect(() => {
    async function checkAiStatus() {
      try {
        const res = await fetch("/api/ai/status");
        const data = await res.json();
        setAiStatus(data);
      } catch {
        setAiStatus({ available: false, provider: "unknown" });
      } finally {
        setAiLoading(false);
      }
    }
    checkAiStatus();
  }, []);

  async function onSubmit(data: FormValues) {
    setIsLoading(true);
    try {
      const result = await updateProfile({
        full_name: data.full_name,
        timezone: data.timezone,
        default_contact_frequency_days: data.default_contact_frequency_days,
      });

      if (result.error) {
        toast({
          title: "Error",
          description: result.error,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Settings saved",
          description: "Your profile has been updated successfully.",
        });
      }
    } catch {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Profile Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Profile</CardTitle>
          <CardDescription>
            Your personal information and preferences.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="full_name">Full Name</Label>
            <Input
              id="full_name"
              placeholder="Your name"
              {...register("full_name")}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="timezone">Timezone</Label>
            <Select
              value={timezoneValue}
              onValueChange={(value) => setValue("timezone", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select your timezone" />
              </SelectTrigger>
              <SelectContent>
                {TIMEZONES.map((tz) => (
                  <SelectItem key={tz.value} value={tz.value}>
                    {tz.label} ({tz.value})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="default_contact_frequency_days">
              Default Contact Frequency (days)
            </Label>
            <Input
              id="default_contact_frequency_days"
              type="number"
              min={1}
              max={365}
              placeholder="14"
              {...register("default_contact_frequency_days", {
                valueAsNumber: true,
              })}
            />
            <p className="text-xs text-muted-foreground">
              The default number of days between contacts for new friends. You
              can customize this per friend.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* AI Configuration Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Cpu className="h-5 w-5 text-amber-600" />
            AI Configuration
          </CardTitle>
          <CardDescription>
            AI is used for briefings, gift suggestions, and interaction parsing.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <p className="text-sm font-medium">Provider Status</p>
              <p className="text-xs text-muted-foreground">
                Current AI provider availability
              </p>
            </div>
            {aiLoading ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Checking...
              </div>
            ) : aiStatus?.available ? (
              <div className="flex items-center gap-2 text-sm text-green-600">
                <CheckCircle2 className="h-4 w-4" />
                Connected
              </div>
            ) : (
              <div className="flex items-center gap-2 text-sm text-destructive">
                <XCircle className="h-4 w-4" />
                Unavailable
              </div>
            )}
          </div>

          <div className="rounded-lg border p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Provider</span>
              <span className="text-sm font-medium capitalize">
                {aiStatus?.provider ?? "..."}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Ollama URL</span>
              <span className="text-sm font-mono text-muted-foreground">
                {process.env.NEXT_PUBLIC_OLLAMA_BASE_URL ||
                  "http://localhost:11434"}
              </span>
            </div>
          </div>

          {!aiStatus?.available && !aiLoading && (
            <p className="text-xs text-muted-foreground">
              Make sure Ollama is running and accessible. AI features like
              briefings and gift suggestions require a working AI provider.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={isLoading}
          className="bg-amber-600 hover:bg-amber-700 text-white"
        >
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Settings
        </Button>
      </div>
    </form>
  );
}
