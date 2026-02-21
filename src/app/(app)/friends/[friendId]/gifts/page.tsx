import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Gift } from "lucide-react";
import { getFriendById } from "@/lib/queries/friends";
import { getGiftsByFriend } from "@/lib/queries/gifts";
import { GiftList } from "@/components/gifts/gift-list";
import { AIGiftSuggest } from "@/components/gifts/ai-gift-suggest";
import { NewGiftDialog } from "./new-gift-dialog";
import { Button } from "@/components/ui/button";

interface GiftsPageProps {
  params: Promise<{ friendId: string }>;
}

export default async function GiftsPage({ params }: GiftsPageProps) {
  const { friendId } = await params;
  const [{ data: friend, error: friendError }, { data: gifts }] =
    await Promise.all([getFriendById(friendId), getGiftsByFriend(friendId)]);

  if (!friend || friendError) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back button */}
      <Button variant="ghost" size="sm" asChild>
        <Link href={`/friends/${friend.id}`}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to {friend.first_name}
        </Link>
      </Button>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-amber-50 p-2">
            <Gift className="h-5 w-5 text-amber-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Gift Ideas
            </h1>
            <p className="text-sm text-muted-foreground">
              for {friend.first_name} {friend.last_name}
            </p>
          </div>
        </div>
        <NewGiftDialog friendId={friend.id} />
      </div>

      {/* AI Suggest */}
      <AIGiftSuggest friendId={friend.id} />

      {/* Gift List */}
      <GiftList gifts={gifts ?? []} friendId={friend.id} />
    </div>
  );
}
