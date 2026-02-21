"use client";

import { useState, useCallback } from "react";
import { Sparkles, RefreshCw, Loader2, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface BriefingViewProps {
  friendId: string;
  friendName: string;
  cachedBriefing?: string;
  isStale?: boolean;
}

function renderBriefingContent(content: string) {
  // Simple markdown-like rendering for bullet points and headers
  const lines = content.split("\n");

  return lines.map((line, index) => {
    const trimmed = line.trim();

    // Empty line = paragraph break
    if (!trimmed) {
      return <div key={index} className="h-2" />;
    }

    // Headers (### or ## or #)
    if (trimmed.startsWith("### ")) {
      return (
        <h4 key={index} className="font-semibold text-foreground mt-4 mb-1">
          {trimmed.slice(4)}
        </h4>
      );
    }
    if (trimmed.startsWith("## ")) {
      return (
        <h3 key={index} className="font-semibold text-lg text-foreground mt-4 mb-1">
          {trimmed.slice(3)}
        </h3>
      );
    }
    if (trimmed.startsWith("# ")) {
      return (
        <h2 key={index} className="font-bold text-xl text-foreground mt-4 mb-2">
          {trimmed.slice(2)}
        </h2>
      );
    }

    // Bold text markers (**text**)
    const renderInlineFormatting = (text: string) => {
      const parts = text.split(/(\*\*[^*]+\*\*)/g);
      return parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <span key={i} className="font-semibold">
              {part.slice(2, -2)}
            </span>
          );
        }
        return part;
      });
    };

    // Bullet points (- or *)
    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      return (
        <div key={index} className="flex items-start gap-2 ml-2 my-0.5">
          <span className="text-amber-500 mt-1.5 text-xs">&#9679;</span>
          <span className="text-sm text-muted-foreground">
            {renderInlineFormatting(trimmed.slice(2))}
          </span>
        </div>
      );
    }

    // Numbered lists (1. 2. etc)
    const numberedMatch = trimmed.match(/^(\d+)\.\s(.+)/);
    if (numberedMatch) {
      return (
        <div key={index} className="flex items-start gap-2 ml-2 my-0.5">
          <span className="text-amber-500 text-sm font-medium min-w-[1.25rem]">
            {numberedMatch[1]}.
          </span>
          <span className="text-sm text-muted-foreground">
            {renderInlineFormatting(numberedMatch[2])}
          </span>
        </div>
      );
    }

    // Regular text
    return (
      <p key={index} className="text-sm text-muted-foreground">
        {renderInlineFormatting(trimmed)}
      </p>
    );
  });
}

export function BriefingView({
  friendId,
  friendName,
  cachedBriefing,
  isStale,
}: BriefingViewProps) {
  const [content, setContent] = useState<string>(cachedBriefing ?? "");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isUnavailable, setIsUnavailable] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasBriefing = content.length > 0;
  const showStaleIndicator = isStale && !isGenerating && hasBriefing;

  const generateBriefing = useCallback(async () => {
    setIsGenerating(true);
    setError(null);
    setIsUnavailable(false);
    setContent("");

    try {
      const response = await fetch("/api/ai/briefing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ friendId }),
      });

      if (response.status === 503) {
        setIsUnavailable(true);
        setIsGenerating(false);
        return;
      }

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to generate briefing");
      }

      // Check if this is a cached JSON response
      const contentType = response.headers.get("Content-Type");
      if (contentType?.includes("application/json")) {
        const data = await response.json();
        setContent(data.content);
        setIsGenerating(false);
        return;
      }

      // Stream the response
      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("No response body");
      }

      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        accumulated += chunk;
        setContent(accumulated);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "An unexpected error occurred";
      setError(message);
    } finally {
      setIsGenerating(false);
    }
  }, [friendId]);

  return (
    <div className="space-y-4">
      {/* AI unavailable banner */}
      {isUnavailable && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="flex items-center gap-3 p-4">
            <WifiOff className="h-5 w-5 text-amber-600 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-amber-800">
                AI features are offline
              </p>
              <p className="text-sm text-amber-600">
                Start Ollama to enable AI briefings. Run{" "}
                <code className="bg-amber-100 px-1 py-0.5 rounded text-xs">
                  ollama serve
                </code>{" "}
                in your terminal.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error banner */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <p className="text-sm text-red-800">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Generate / Refresh button */}
      <div className="flex items-center gap-2">
        <Button
          onClick={generateBriefing}
          disabled={isGenerating}
          variant={hasBriefing ? "outline" : "default"}
        >
          {isGenerating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : hasBriefing ? (
            <>
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh Briefing
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-4 w-4" />
              Generate Briefing
            </>
          )}
        </Button>

        {showStaleIndicator && (
          <span className="text-xs text-muted-foreground italic">
            This briefing may be outdated. Click refresh for the latest.
          </span>
        )}
      </div>

      {/* Briefing content */}
      {hasBriefing && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-500" />
              Your briefing for {friendName}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-0.5">
            {renderBriefingContent(content)}
            {isGenerating && (
              <span className="inline-block w-1.5 h-4 bg-amber-500 animate-pulse ml-0.5 align-text-bottom" />
            )}
          </CardContent>
        </Card>
      )}

      {/* Empty state */}
      {!hasBriefing && !isGenerating && !isUnavailable && !error && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <div className="rounded-full bg-amber-50 p-3 mb-3">
              <Sparkles className="h-6 w-6 text-amber-500" />
            </div>
            <h3 className="font-semibold text-foreground mb-1">
              No briefing yet
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              Generate an AI-powered briefing to help you prepare for catching
              up with {friendName}. It will summarize recent interactions, open
              topics, and suggest conversation starters.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
