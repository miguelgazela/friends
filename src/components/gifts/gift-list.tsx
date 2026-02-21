"use client";

import { useState } from "react";
import {
  Gift,
  ExternalLink,
  X,
  Loader2,
  Check,
  Square,
} from "lucide-react";
import { toggleGiftPurchased, deleteGift } from "@/lib/actions/gifts";
import type { Gift as GiftType } from "@/lib/queries/gifts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface GiftListProps {
  gifts: GiftType[];
  friendId: string;
}

const priceRangeConfig = {
  budget: { label: "Budget", className: "bg-green-100 text-green-800 border-green-200" },
  moderate: { label: "Moderate", className: "bg-amber-100 text-amber-800 border-amber-200" },
  splurge: { label: "Splurge", className: "bg-rose-100 text-rose-800 border-rose-200" },
};

export function GiftList({ gifts }: GiftListProps) {
  if (gifts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="rounded-full bg-amber-50 p-3 mb-3">
          <Gift className="h-6 w-6 text-amber-500" />
        </div>
        <h3 className="font-semibold text-foreground mb-1">No gift ideas yet</h3>
        <p className="text-sm text-muted-foreground max-w-sm">
          Start collecting gift ideas so you&apos;re always ready for any occasion.
        </p>
      </div>
    );
  }

  const unpurchased = gifts.filter((g) => !g.purchased);
  const purchased = gifts.filter((g) => g.purchased);

  return (
    <div className="space-y-6">
      {unpurchased.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Ideas ({unpurchased.length})
          </h3>
          {unpurchased.map((gift) => (
            <GiftCard key={gift.id} gift={gift} />
          ))}
        </div>
      )}

      {purchased.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Purchased ({purchased.length})
          </h3>
          {purchased.map((gift) => (
            <GiftCard key={gift.id} gift={gift} />
          ))}
        </div>
      )}
    </div>
  );
}

function GiftCard({ gift }: { gift: GiftType }) {
  const [isToggling, setIsToggling] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleToggle() {
    setIsToggling(true);
    try {
      await toggleGiftPurchased(gift.id);
    } finally {
      setIsToggling(false);
    }
  }

  async function handleDelete() {
    setIsDeleting(true);
    try {
      await deleteGift(gift.id);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <Card className={gift.purchased ? "opacity-60" : ""}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          {/* Purchased checkbox */}
          <button
            onClick={handleToggle}
            disabled={isToggling}
            className="mt-0.5 shrink-0 text-muted-foreground hover:text-amber-600 transition-colors"
            title={gift.purchased ? "Mark as not purchased" : "Mark as purchased"}
          >
            {isToggling ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : gift.purchased ? (
              <Check className="h-5 w-5 text-amber-600" />
            ) : (
              <Square className="h-5 w-5" />
            )}
          </button>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4
                className={`font-medium text-foreground ${
                  gift.purchased ? "line-through" : ""
                }`}
              >
                {gift.title}
              </h4>
              {gift.price_range && (
                <Badge
                  className={
                    priceRangeConfig[gift.price_range]?.className ??
                    "bg-gray-100 text-gray-800"
                  }
                >
                  {priceRangeConfig[gift.price_range]?.label ?? gift.price_range}
                </Badge>
              )}
              {gift.occasion && (
                <Badge variant="secondary" className="text-xs">
                  {gift.occasion}
                </Badge>
              )}
            </div>

            {gift.notes && (
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                {gift.notes}
              </p>
            )}

            {gift.url && (
              <a
                href={gift.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm text-amber-600 hover:text-amber-700 hover:underline mt-1"
                onClick={(e) => e.stopPropagation()}
              >
                <ExternalLink className="h-3.5 w-3.5" />
                View link
              </a>
            )}
          </div>

          {/* Delete button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            disabled={isDeleting}
            className="shrink-0 text-muted-foreground hover:text-destructive h-8 w-8 p-0"
          >
            {isDeleting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <X className="h-3.5 w-3.5" />
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
