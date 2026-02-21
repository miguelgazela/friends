import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CircleDot } from "lucide-react";
import { getCircleById } from "@/lib/queries/circles";
import { FriendCard } from "@/components/friends/friend-card";
import { CircleActions } from "./circle-actions";
import { AddFriendDialog } from "./add-friend-dialog";
import { Button } from "@/components/ui/button";

interface CircleDetailPageProps {
  params: Promise<{ circleId: string }>;
}

export default async function CircleDetailPage({
  params,
}: CircleDetailPageProps) {
  const { circleId } = await params;
  const { data: circle, error } = await getCircleById(circleId);

  if (!circle || error) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back button */}
      <Button variant="ghost" size="sm" asChild>
        <Link href="/circles">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Circles
        </Link>
      </Button>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <span
            className="mt-1 h-5 w-5 rounded-full shrink-0"
            style={{ backgroundColor: circle.color || "#f59e0b" }}
          />
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {circle.name}
            </h1>
            {circle.description && (
              <p className="text-sm text-muted-foreground mt-1">
                {circle.description}
              </p>
            )}
            <p className="text-sm text-muted-foreground mt-1">
              {circle.memberCount}{" "}
              {circle.memberCount === 1 ? "member" : "members"}
            </p>
          </div>
        </div>
        <CircleActions circle={circle} />
      </div>

      {/* Actions row */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">Members</h2>
        <AddFriendDialog
          circleId={circle.id}
          currentMemberIds={circle.members.map((m) => m.id)}
        />
      </div>

      {/* Members list */}
      {circle.members.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {circle.members.map((member) => (
            <FriendCard key={member.id} friend={member} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="rounded-full bg-amber-50 p-3 mb-3">
            <CircleDot className="h-6 w-6 text-amber-500" />
          </div>
          <h3 className="font-semibold text-foreground mb-1">
            No members yet
          </h3>
          <p className="text-sm text-muted-foreground max-w-sm mb-4">
            Add friends to this circle to keep them organized.
          </p>
          <AddFriendDialog
            circleId={circle.id}
            currentMemberIds={[]}
          />
        </div>
      )}
    </div>
  );
}
