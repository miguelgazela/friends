"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error("App error:", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="rounded-full bg-amber-50 p-4 mb-6">
        <AlertTriangle className="h-10 w-10 text-amber-500" />
      </div>
      <h2 className="text-2xl font-bold text-foreground mb-2">
        Something went wrong
      </h2>
      <p className="text-muted-foreground mb-6 max-w-md">
        An unexpected error occurred. Don&apos;t worry, your data is safe. Try
        refreshing the page or come back later.
      </p>
      {error.message && (
        <p className="text-sm text-muted-foreground/70 mb-4 font-mono max-w-md truncate">
          {error.message}
        </p>
      )}
      <Button
        onClick={reset}
        className="bg-amber-600 hover:bg-amber-700 text-white"
      >
        Try again
      </Button>
    </div>
  );
}
