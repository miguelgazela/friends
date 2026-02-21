import { Suspense } from "react";
import Link from "next/link";
import { Plus, Users } from "lucide-react";
import { getFriends } from "@/lib/queries/friends";
import { Button } from "@/components/ui/button";
import { FriendCard } from "@/components/friends/friend-card";
import { FriendSearch } from "@/components/friends/friend-search";

interface FriendsPageProps {
  searchParams: Promise<{ search?: string }>;
}

export default async function FriendsPage({ searchParams }: FriendsPageProps) {
  const params = await searchParams;
  const search = params.search || "";
  const { data: friends } = await getFriends({ search });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Your Friends</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {friends && friends.length > 0
              ? `${friends.length} friend${friends.length === 1 ? "" : "s"}`
              : "Keep track of the people who matter"}
          </p>
        </div>
        <Button asChild>
          <Link href="/friends/new">
            <Plus className="mr-2 h-4 w-4" />
            Add Friend
          </Link>
        </Button>
      </div>

      <Suspense fallback={null}>
        <FriendSearch />
      </Suspense>

      {friends && friends.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {friends.map((friend) => (
            <FriendCard key={friend.id} friend={friend} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="rounded-full bg-amber-50 p-4 mb-4">
            <Users className="h-8 w-8 text-amber-500" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1">
            No friends yet
          </h3>
          <p className="text-muted-foreground mb-4 max-w-sm">
            Add your first friend to get started! Keep track of birthdays,
            interests, and when you last connected.
          </p>
          <Button asChild>
            <Link href="/friends/new">
              <Plus className="mr-2 h-4 w-4" />
              Add Your First Friend
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
