"use client";

import { useState } from "react";
import { Sparkles, Plus, Loader2, AlertCircle } from "lucide-react";
import { createGift } from "@/lib/actions/gifts";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

interface GiftSuggestion {
  title: string;
  reason: string;
  priceRange: "budget" | "moderate" | "splurge";
}

interface AIGiftSuggestProps {
  friendId: string;
}

const priceRangeConfig = {
  budget: {
    label: "Budget",
    className: "bg-green-100 text-green-800 border-green-200",
  },
  moderate: {
    label: "Moderate",
    className: "bg-amber-100 text-amber-800 border-amber-200",
  },
  splurge: {
    label: "Splurge",
    className: "bg-rose-100 text-rose-800 border-rose-200",
  },
};

export function AIGiftSuggest({ friendId }: AIGiftSuggestProps) {
  const [suggestions, setSuggestions] = useState<GiftSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [addingIndex, setAddingIndex] = useState<number | null>(null);

  async function handleSuggest() {
    setIsLoading(true);
    setError(null);
    setSuggestions([]);

    try {
      const response = await fetch("/api/ai/gift-suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ friendId }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.code === "AI_UNAVAILABLE") {
          setError(
            "AI service is unavailable. Start Ollama to enable gift suggestions."
          );
        } else {
          setError(data.error || "Failed to get suggestions.");
        }
        return;
      }

      setSuggestions(data.suggestions || []);
    } catch {
      setError("Failed to connect to AI service. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleAddSuggestion(suggestion: GiftSuggestion, index: number) {
    setAddingIndex(index);
    try {
      await createGift({
        friend_id: friendId,
        title: suggestion.title,
        price_range: suggestion.priceRange,
        notes: suggestion.reason,
        url: "",
        occasion: "",
      });
      // Remove the added suggestion from the list
      setSuggestions((prev) => prev.filter((_, i) => i !== index));
    } finally {
      setAddingIndex(null);
    }
  }

  return (
    <div className="space-y-4">
      <Button
        variant="outline"
        onClick={handleSuggest}
        disabled={isLoading}
        className="border-amber-200 text-amber-700 hover:bg-amber-50"
      >
        {isLoading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Sparkles className="mr-2 h-4 w-4" />
        )}
        {isLoading ? "Thinking..." : "Suggest Gifts"}
      </Button>

      {error && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 rounded-lg p-3">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {suggestions.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            AI Suggestions
          </h4>
          {suggestions.map((suggestion, index) => (
            <Card key={index} className="border-amber-100">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-medium text-foreground">
                        {suggestion.title}
                      </h4>
                      <Badge
                        className={
                          priceRangeConfig[suggestion.priceRange]?.className ??
                          "bg-gray-100 text-gray-800"
                        }
                      >
                        {priceRangeConfig[suggestion.priceRange]?.label ??
                          suggestion.priceRange}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {suggestion.reason}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleAddSuggestion(suggestion, index)}
                    disabled={addingIndex === index}
                    className="shrink-0 bg-amber-600 hover:bg-amber-700 text-white"
                  >
                    {addingIndex === index ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <>
                        <Plus className="mr-1.5 h-3.5 w-3.5" />
                        Add
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
