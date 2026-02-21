import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FriendFormClient } from "@/components/friends/friend-form-client";

export default function NewFriendPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/friends">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Add a Friend</h1>
          <p className="text-sm text-muted-foreground">
            Fill in what you know — you can always add more later.
          </p>
        </div>
      </div>

      <FriendFormClient />
    </div>
  );
}
