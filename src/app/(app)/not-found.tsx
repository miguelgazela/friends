import Link from "next/link";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="rounded-full bg-amber-50 p-4 mb-6">
        <Search className="h-10 w-10 text-amber-500" />
      </div>
      <h2 className="text-2xl font-bold text-foreground mb-2">
        Page not found
      </h2>
      <p className="text-muted-foreground mb-6 max-w-md">
        We couldn&apos;t find the page you&apos;re looking for. It might have
        been moved or no longer exists.
      </p>
      <Button asChild className="bg-amber-600 hover:bg-amber-700 text-white">
        <Link href="/dashboard">Go to Dashboard</Link>
      </Button>
    </div>
  );
}
