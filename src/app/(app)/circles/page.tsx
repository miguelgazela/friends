import Link from "next/link";
import { CircleDot, Users } from "lucide-react";
import { getCircles } from "@/lib/queries/circles";
import { NewCircleDialog } from "./new-circle-dialog";
import { Card, CardContent } from "@/components/ui/card";

export default async function CirclesPage() {
  const { data: circles } = await getCircles();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-amber-50 p-2">
            <CircleDot className="h-5 w-5 text-amber-500" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Circles</h1>
        </div>
        <NewCircleDialog />
      </div>

      {/* Circle Grid */}
      {circles && circles.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {circles.map((circle) => (
            <Link key={circle.id} href={`/circles/${circle.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer hover:border-amber-200 h-full">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3">
                    <span
                      className="mt-1 h-4 w-4 rounded-full shrink-0"
                      style={{
                        backgroundColor: circle.color || "#f59e0b",
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground truncate">
                        {circle.name}
                      </h3>
                      {circle.description && (
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                          {circle.description}
                        </p>
                      )}
                      <div className="flex items-center gap-1.5 mt-3 text-xs text-muted-foreground">
                        <Users className="h-3.5 w-3.5" />
                        <span>
                          {circle.memberCount}{" "}
                          {circle.memberCount === 1 ? "member" : "members"}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="rounded-full bg-amber-50 p-3 mb-3">
            <CircleDot className="h-6 w-6 text-amber-500" />
          </div>
          <h3 className="font-semibold text-foreground mb-1">
            No circles yet
          </h3>
          <p className="text-sm text-muted-foreground max-w-sm mb-4">
            Create circles to group your friends -- college buddies, work
            colleagues, book club, and more.
          </p>
          <NewCircleDialog />
        </div>
      )}
    </div>
  );
}
