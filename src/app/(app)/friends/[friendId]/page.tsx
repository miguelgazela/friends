import { notFound } from "next/navigation";
import Link from "next/link";
import { format, formatDistanceToNow } from "date-fns";
import {
  ArrowLeft,
  Pencil,
  MessageSquarePlus,
  Sparkles,
  MapPin,
  Building2,
  Calendar,
  Heart,
  Clock,
  Utensils,
  Users,
  BookOpen,
  GitBranch,
  Gift,
  Home,
} from "lucide-react";
import { getFriendWithInteractions } from "@/lib/queries/friends";
import { getThreadsByFriend } from "@/lib/queries/threads";
import { getGiftsByFriend } from "@/lib/queries/gifts";
import { ThreadList } from "@/components/threads/thread-list";
import { GiftList } from "@/components/gifts/gift-list";
import { AIGiftSuggest } from "@/components/gifts/ai-gift-suggest";
import { NewThreadDialog } from "./threads/new-thread-dialog";
import { NewGiftDialog } from "./gifts/new-gift-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { FriendAvatar } from "@/components/friends/friend-avatar";
import { FriendDetailActions } from "@/components/friends/friend-detail-actions";

interface FriendDetailPageProps {
  params: Promise<{ friendId: string }>;
}

function getDriftStatus(
  lastInteractionAt: string | null,
  desiredFrequencyDays: number
): "green" | "amber" | "red" {
  if (!lastInteractionAt) return "red";

  const lastInteraction = new Date(lastInteractionAt);
  const now = new Date();
  const daysSince = Math.floor(
    (now.getTime() - lastInteraction.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (daysSince <= desiredFrequencyDays) return "green";
  if (daysSince <= desiredFrequencyDays * 1.5) return "amber";
  return "red";
}

const driftLabels = {
  green: "On track",
  amber: "Drifting",
  red: "Overdue",
};

const driftBadgeClasses = {
  green: "bg-drift-green/10 text-drift-green border-drift-green/20",
  amber: "bg-drift-amber/10 text-drift-amber border-drift-amber/20",
  red: "bg-drift-red/10 text-drift-red border-drift-red/20",
};

const interactionTypeBadgeClasses: Record<string, string> = {
  coffee: "bg-amber-100 text-amber-800",
  dinner: "bg-orange-100 text-orange-800",
  drinks: "bg-purple-100 text-purple-800",
  call: "bg-blue-100 text-blue-800",
  video_call: "bg-indigo-100 text-indigo-800",
  text: "bg-green-100 text-green-800",
  social_media: "bg-pink-100 text-pink-800",
  activity: "bg-teal-100 text-teal-800",
  date_night: "bg-rose-100 text-rose-800",
  family_gathering: "bg-sky-100 text-sky-800",
  other: "bg-gray-100 text-gray-800",
};

const relationshipBadgeClasses: Record<string, string> = {
  friend: "bg-amber-100 text-amber-800 border-amber-200",
  partner: "bg-rose-100 text-rose-800 border-rose-200",
  family: "bg-sky-100 text-sky-800 border-sky-200",
};

const relationshipLabels: Record<string, string> = {
  friend: "Friend",
  partner: "Partner",
  family: "Family",
};

const familyRoleLabels: Record<string, string> = {
  parent: "Parent",
  sibling: "Sibling",
  child: "Child",
  cousin: "Cousin",
  grandparent: "Grandparent",
  grandchild: "Grandchild",
  aunt_uncle: "Aunt/Uncle",
  niece_nephew: "Niece/Nephew",
  in_law: "In-Law",
  other: "Other",
};

export default async function FriendDetailPage({
  params,
}: FriendDetailPageProps) {
  const { friendId } = await params;
  const [{ data: friend, error }, { data: threads }, { data: gifts }] =
    await Promise.all([
      getFriendWithInteractions(friendId),
      getThreadsByFriend(friendId),
      getGiftsByFriend(friendId),
    ]);

  if (!friend || error) {
    notFound();
  }

  const driftStatus = getDriftStatus(
    friend.last_interaction_at,
    friend.desired_contact_frequency_days
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back button */}
      <Button variant="ghost" size="sm" asChild>
        <Link href="/friends">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to My People
        </Link>
      </Button>

      {/* Friend header */}
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <FriendAvatar
            firstName={friend.first_name}
            lastName={friend.last_name || ""}
            avatarUrl={friend.avatar_url}
            size="lg"
            driftStatus={driftStatus}
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-foreground">
                {friend.first_name} {friend.last_name}
              </h1>
              <Badge className={relationshipBadgeClasses[friend.relationship_type] ?? relationshipBadgeClasses.friend}>
                {friend.relationship_type === "partner" && <Heart className="h-3 w-3 mr-1" />}
                {friend.relationship_type === "family" && <Home className="h-3 w-3 mr-1" />}
                {relationshipLabels[friend.relationship_type] ?? "Friend"}
              </Badge>
              <Badge className={driftBadgeClasses[driftStatus]}>
                {driftLabels[driftStatus]}
              </Badge>
            </div>
            {friend.nickname && (
              <p className="text-muted-foreground">&ldquo;{friend.nickname}&rdquo;</p>
            )}
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
              {friend.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {friend.location}
                </span>
              )}
              {friend.company && (
                <span className="flex items-center gap-1">
                  <Building2 className="h-3.5 w-3.5" />
                  {friend.company}
                  {friend.job_title ? ` - ${friend.job_title}` : ""}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/friends/${friend.id}/edit`}>
              <Pencil className="mr-2 h-3.5 w-3.5" />
              Edit
            </Link>
          </Button>
          <FriendDetailActions friendId={friend.id} />
        </div>
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <Link href={`/friends/${friend.id}/interactions/new`}>
            <MessageSquarePlus className="mr-2 h-4 w-4" />
            Log Interaction
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href={`/friends/${friend.id}/briefing`}>
            <Sparkles className="mr-2 h-4 w-4" />
            Get Briefing
          </Link>
        </Button>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="threads">Threads</TabsTrigger>
          <TabsTrigger value="gifts">Gifts</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          {/* Contact Frequency */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="h-4 w-4 text-amber-500" />
                Contact Frequency
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Desired: every{" "}
                    <span className="font-medium text-foreground">
                      {friend.desired_contact_frequency_days} days
                    </span>
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Last contact:{" "}
                    <span className="font-medium text-foreground">
                      {friend.last_interaction_at
                        ? formatDistanceToNow(
                            new Date(friend.last_interaction_at),
                            { addSuffix: true }
                          )
                        : "Never"}
                    </span>
                  </p>
                </div>
                <Badge className={`text-sm ${driftBadgeClasses[driftStatus]}`}>
                  {driftLabels[driftStatus]}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Personal Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Heart className="h-4 w-4 text-amber-500" />
                Personal Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {friend.birthday && (
                <div className="flex items-start gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Birthday</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(friend.birthday + "T00:00:00"), "MMMM d, yyyy")}
                    </p>
                  </div>
                </div>
              )}
              {friend.relationship_type === "partner" && friend.anniversary && (
                <div className="flex items-start gap-2">
                  <Heart className="h-4 w-4 text-rose-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Anniversary</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(friend.anniversary + "T00:00:00"), "MMMM d, yyyy")}
                    </p>
                  </div>
                </div>
              )}
              {friend.relationship_type === "family" && friend.family_role && (
                <div className="flex items-start gap-2">
                  <Home className="h-4 w-4 text-blue-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Family Role</p>
                    <p className="text-sm text-muted-foreground">
                      {familyRoleLabels[friend.family_role] ?? friend.family_role}
                    </p>
                  </div>
                </div>
              )}
              {friend.relationship_type !== "family" && friend.how_we_met && (
                <div className="flex items-start gap-2">
                  <Users className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">How You Met</p>
                    <p className="text-sm text-muted-foreground">
                      {friend.how_we_met}
                    </p>
                  </div>
                </div>
              )}
              {friend.relationship_type !== "family" && friend.family_details && (
                <div className="flex items-start gap-2">
                  <Heart className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Family</p>
                    <p className="text-sm text-muted-foreground">
                      {friend.family_details}
                    </p>
                  </div>
                </div>
              )}
              {friend.interests && friend.interests.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-1.5">Interests</p>
                  <div className="flex flex-wrap gap-1.5">
                    {friend.interests.map((interest) => (
                      <Badge key={interest} variant="secondary">
                        {interest}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              {friend.food_preferences && (
                <div className="flex items-start gap-2">
                  <Utensils className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Food Preferences</p>
                    <p className="text-sm text-muted-foreground">
                      {friend.food_preferences}
                    </p>
                  </div>
                </div>
              )}
              {friend.notes && (
                <div className="flex items-start gap-2">
                  <BookOpen className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Notes</p>
                    <p className="text-sm text-muted-foreground">
                      {friend.notes}
                    </p>
                  </div>
                </div>
              )}
              {!friend.birthday &&
                !friend.anniversary &&
                !friend.family_role &&
                !(friend.relationship_type !== "family" && friend.how_we_met) &&
                !(friend.relationship_type !== "family" && friend.family_details) &&
                (!friend.interests || friend.interests.length === 0) &&
                !friend.food_preferences &&
                !friend.notes && (
                  <p className="text-sm text-muted-foreground italic">
                    No personal details added yet.{" "}
                    <Link
                      href={`/friends/${friend.id}/edit`}
                      className="text-amber-600 hover:underline"
                    >
                      Add some details
                    </Link>{" "}
                    to remember more about {friend.first_name}.
                  </p>
                )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Timeline Tab */}
        <TabsContent value="timeline" className="space-y-4">
          {friend.interactions && friend.interactions.length > 0 ? (
            <div className="space-y-3">
              {friend.interactions.map((interaction) => (
                <Card key={interaction.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <Badge
                          className={
                            interactionTypeBadgeClasses[interaction.type] ||
                            interactionTypeBadgeClasses.other
                          }
                        >
                          {interaction.type.replace("_", " ")}
                        </Badge>
                        <div>
                          <p className="text-sm font-medium">
                            {format(
                              new Date(interaction.date),
                              "MMM d, yyyy"
                            )}
                          </p>
                          {interaction.notes && (
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                              {interaction.notes}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="rounded-full bg-amber-50 p-3 mb-3">
                <MessageSquarePlus className="h-6 w-6 text-amber-500" />
              </div>
              <h3 className="font-semibold text-foreground mb-1">
                No interactions yet
              </h3>
              <p className="text-sm text-muted-foreground mb-3 max-w-sm">
                Log your first interaction with {friend.first_name} to start
                building your timeline.
              </p>
              <Button size="sm" asChild>
                <Link href={`/friends/${friend.id}/interactions/new`}>
                  <MessageSquarePlus className="mr-2 h-4 w-4" />
                  Log Interaction
                </Link>
              </Button>
            </div>
          )}
        </TabsContent>

        {/* Threads Tab */}
        <TabsContent value="threads" className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Ongoing storylines in {friend.first_name}&apos;s life.
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link href={`/friends/${friend.id}/threads`}>
                  <GitBranch className="mr-2 h-3.5 w-3.5" />
                  View All
                </Link>
              </Button>
              <NewThreadDialog friendId={friend.id} />
            </div>
          </div>
          <ThreadList threads={threads ?? []} friendId={friend.id} />
        </TabsContent>

        {/* Gifts Tab */}
        <TabsContent value="gifts" className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Gift ideas for {friend.first_name}.
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link href={`/friends/${friend.id}/gifts`}>
                  <Gift className="mr-2 h-3.5 w-3.5" />
                  View All
                </Link>
              </Button>
              <NewGiftDialog friendId={friend.id} />
            </div>
          </div>
          <AIGiftSuggest friendId={friend.id} />
          <GiftList gifts={gifts ?? []} friendId={friend.id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
