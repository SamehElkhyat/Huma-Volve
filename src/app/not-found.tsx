import Link from "next/link";
import { Button } from "@/shared/ui/button";

export default function NotFound() {
  return (
    <main className="bg-canvas flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-primary text-6xl font-semibold">404</p>
      <h1 className="text-heading text-2xl font-semibold">Page not found</h1>
      <p className="text-body max-w-sm text-sm">The page you are looking for does not exist or was moved.</p>
      <Link href="/dashboard">
        <Button>Back to dashboard</Button>
      </Link>
    </main>
  );
}
