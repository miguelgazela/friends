import Link from "next/link";
import { format, formatDistanceToNow } from "date-fns";
import {
  Cake,
  Plus,
  UserPlus,
  Clock,
  Users,
  MessageSquare,
  GitBranch,
  BarChart3,
  Coffee,
  UtensilsCrossed,
  Wine,
  Phone,
  Video,
  Share2,
  Activity,
  MoreHorizontal,
  Heart,
  Home,
} from "lucide-react";
import { getDashboardData } from "@/lib/queries/dashboard";
import { getDriftLabel } from "@/lib/utils/drift";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FriendAvatar } from "@/components/friends/friend-avatar";

const interactionIconMap: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  coffee: Coffee,
  dinner: UtensilsCrossed,
  drinks: Wine,
  call: Phone,
  video_call: Video,
  text: MessageSquare,
  social_media: Share2,
  activity: Activity,
  date_night: Heart,
  family_gathering: Home,
  other: MoreHorizontal,
};

const driftBadgeClasses: Record<string, string> = {
  green: "bg-drift-green/10 text-drift-green border-drift-green/20",
  amber: "bg-drift-amber/10 text-drift-amber border-drift-amber/20",
  red: "bg-drift-red/10 text-drift-red border-drift-red/20",
};

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default async function DashboardPage() {
  const { data, error } = await getDashboardData();

  if (error || !data) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-destructive">
          Failed to load dashboard: {error}
        </p>
      </div>
    );
  }

  const {
    upcomingBirthdays,
    upcomingAnniversaries,
    driftingFriends,
    recentInteractions,
    openThreads,
    friendCount,
    interactionCount,
  } = data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {getGreeting()}! Here&apos;s what&apos;s happening with your
            relationships.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            asChild
            className="bg-amber-600 hover:bg-amber-700 text-white"
          >
            <Link href="/interactions/new">
              <Plus className="mr-2 h-4 w-4" />
              Log Interaction
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/friends/new">
              <UserPlus className="mr-2 h-4 w-4" />
              Add Person
            </Link>
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100">
              <Users className="h-5 w-5 text-amber-700" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {friendCount}
              </p>
              <p className="text-xs text-muted-foreground">
                My People
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100">
              <BarChart3 className="h-5 w-5 text-amber-700" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {interactionCount}
              </p>
              <p className="text-xs text-muted-foreground">
                Interactions This Month
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Birthdays */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Cake className="h-5 w-5 text-amber-600" />
              <CardTitle className="text-lg">Upcoming Birthdays</CardTitle>
            </div>
            <CardDescription>Birthdays in the next 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            {upcomingBirthdays.length > 0 ? (
              <div className="space-y-3">
                {upcomingBirthdays.map((friend) => (
                  <Link
                    key={friend.id}
                    href={`/friends/${friend.id}`}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-amber-50 transition-colors"
                  >
                    <FriendAvatar
                      firstName={friend.first_name}
                      lastName={friend.last_name || ""}
                      avatarUrl={friend.avatar_url}
                      size="sm"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {friend.first_name} {friend.last_name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {format(friend.nextBirthday, "MMM d")}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className="shrink-0 bg-amber-50 text-amber-700 border-amber-200"
                    >
                      {friend.daysUntilBirthday === 0
                        ? "Today!"
                        : friend.daysUntilBirthday === 1
                          ? "Tomorrow"
                          : `${friend.daysUntilBirthday} days`}
                    </Badge>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center py-6 text-center">
                <Cake className="h-8 w-8 text-muted-foreground/40 mb-2" />
                <p className="text-sm text-muted-foreground">
                  No birthdays coming up
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Anniversaries */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-rose-500" />
              <CardTitle className="text-lg">Upcoming Anniversaries</CardTitle>
            </div>
            <CardDescription>Partner anniversaries in the next 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            {upcomingAnniversaries.length > 0 ? (
              <div className="space-y-3">
                {upcomingAnniversaries.map((friend) => (
                  <Link
                    key={friend.id}
                    href={`/friends/${friend.id}`}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-rose-50 transition-colors"
                  >
                    <FriendAvatar
                      firstName={friend.first_name}
                      lastName={friend.last_name || ""}
                      avatarUrl={friend.avatar_url}
                      size="sm"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {friend.first_name} {friend.last_name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {format(friend.nextAnniversary, "MMM d")}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className="shrink-0 bg-rose-50 text-rose-700 border-rose-200"
                    >
                      {friend.daysUntilAnniversary === 0
                        ? "Today!"
                        : friend.daysUntilAnniversary === 1
                          ? "Tomorrow"
                          : `${friend.daysUntilAnniversary} days`}
                    </Badge>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center py-6 text-center">
                <Heart className="h-8 w-8 text-muted-foreground/40 mb-2" />
                <p className="text-sm text-muted-foreground">
                  No anniversaries coming up
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* People to Catch Up With */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-amber-600" />
              <CardTitle className="text-lg">
                People to Catch Up With
              </CardTitle>
            </div>
            <CardDescription>People you haven&apos;t connected with recently</CardDescription>
          </CardHeader>
          <CardContent>
            {driftingFriends.length > 0 ? (
              <div className="space-y-3">
                {driftingFriends.map((friend) => (
                  <Link
                    key={friend.id}
                    href={`/friends/${friend.id}`}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-amber-50 transition-colors"
                  >
                    <FriendAvatar
                      firstName={friend.first_name}
                      lastName={friend.last_name || ""}
                      avatarUrl={friend.avatar_url}
                      size="sm"
                      driftStatus={friend.driftStatus}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {friend.first_name} {friend.last_name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {friend.daysSince !== null
                          ? `${friend.daysSince} days since last interaction`
                          : "No interactions yet"}
                      </p>
                    </div>
                    <Badge
                      className={`shrink-0 text-[10px] ${driftBadgeClasses[friend.driftStatus]}`}
                    >
                      {getDriftLabel(friend.driftStatus)}
                    </Badge>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center py-6 text-center">
                <Clock className="h-8 w-8 text-muted-foreground/40 mb-2" />
                <p className="text-sm text-muted-foreground">
                  All caught up! No one is drifting.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Interactions */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-amber-600" />
                <CardTitle className="text-lg">Recent Interactions</CardTitle>
              </div>
              <Link
                href="/interactions"
                className="text-xs text-amber-600 hover:text-amber-700 font-medium"
              >
                View all
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {recentInteractions.length > 0 ? (
              <div className="space-y-3">
                {recentInteractions.map((interaction) => {
                  const Icon =
                    interactionIconMap[interaction.type] || MoreHorizontal;
                  const friendName = interaction.friend
                    ? `${interaction.friend.first_name}${interaction.friend.last_name ? ` ${interaction.friend.last_name}` : ""}`
                    : "";
                  return (
                    <Link
                      key={interaction.id}
                      href={`/friends/${interaction.friend_id}`}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-amber-50 transition-colors"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100">
                        <Icon className="h-4 w-4 text-amber-700" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {friendName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(interaction.date), "MMM d, yyyy")}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center py-6 text-center">
                <MessageSquare className="h-8 w-8 text-muted-foreground/40 mb-2" />
                <p className="text-sm text-muted-foreground">
                  No interactions yet. Start logging!
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Open Threads */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GitBranch className="h-5 w-5 text-amber-600" />
                <CardTitle className="text-lg">Open Threads</CardTitle>
              </div>
              <Link
                href="/threads"
                className="text-xs text-amber-600 hover:text-amber-700 font-medium"
              >
                View all
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {openThreads.length > 0 ? (
              <div className="space-y-3">
                {openThreads.map((thread) => {
                  const friendName = thread.friend
                    ? `${thread.friend.first_name}${thread.friend.last_name ? ` ${thread.friend.last_name}` : ""}`
                    : "";
                  return (
                    <Link
                      key={thread.id}
                      href={`/friends/${thread.friend_id}/threads/${thread.id}`}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-amber-50 transition-colors"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100">
                        <GitBranch className="h-4 w-4 text-amber-700" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {thread.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {friendName} &middot;{" "}
                          {formatDistanceToNow(new Date(thread.created_at), {
                            addSuffix: true,
                          })}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center py-6 text-center">
                <GitBranch className="h-8 w-8 text-muted-foreground/40 mb-2" />
                <p className="text-sm text-muted-foreground">
                  No open threads. Track ongoing storylines with your people.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
