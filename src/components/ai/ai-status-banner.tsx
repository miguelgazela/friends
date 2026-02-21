"use client";

import { useState, useEffect } from "react";
import { WifiOff, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function AIStatusBanner() {
  const [isOffline, setIsOffline] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    // Check if the banner was previously dismissed in this session
    const dismissed = sessionStorage.getItem("ai-banner-dismissed");
    if (dismissed === "true") {
      setIsDismissed(true);
      return;
    }

    async function checkStatus() {
      try {
        const response = await fetch("/api/ai/status");
        const data = await response.json();
        setIsOffline(!data.available);
      } catch {
        setIsOffline(true);
      }
    }

    checkStatus();
  }, []);

  if (!isOffline || isDismissed) {
    return null;
  }

  function handleDismiss() {
    setIsDismissed(true);
    sessionStorage.setItem("ai-banner-dismissed", "true");
  }

  return (
    <Card className="border-amber-200 bg-amber-50">
      <CardContent className="flex items-center justify-between gap-3 p-3">
        <div className="flex items-center gap-3">
          <WifiOff className="h-4 w-4 text-amber-600 flex-shrink-0" />
          <p className="text-sm text-amber-700">
            AI features are offline. Start Ollama to enable briefings and smart
            note parsing.
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 text-amber-600 hover:text-amber-800 hover:bg-amber-100 flex-shrink-0"
          onClick={handleDismiss}
        >
          <X className="h-3.5 w-3.5" />
          <span className="sr-only">Dismiss</span>
        </Button>
      </CardContent>
    </Card>
  );
}
