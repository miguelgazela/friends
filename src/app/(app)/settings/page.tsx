import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SettingsForm } from "@/components/settings/settings-form";

export default async function SettingsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your profile and application preferences.
        </p>
      </div>

      <SettingsForm
        profile={{
          full_name: profile?.full_name ?? "",
          timezone: profile?.timezone ?? "",
          default_contact_frequency_days:
            profile?.default_contact_frequency_days ?? 14,
        }}
      />
    </div>
  );
}
