import Link from "next/link";
import { SignedIn, SignedOut } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <main className="container flex min-h-screen flex-col items-center justify-center gap-8 py-16">
      <div className="max-w-2xl text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Your app, secured from the first commit.
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Next.js + Clerk + Neon + Drizzle, with ZIVIS wired in. Sign in, build,
          and let ZIVIS keep an eye on the architecture as it grows.
        </p>
      </div>

      <div className="flex gap-3">
        <SignedOut>
          <Button asChild>
            <Link href="/sign-up">Get started</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/sign-in">Sign in</Link>
          </Button>
        </SignedOut>

        <SignedIn>
          <Button asChild>
            <Link href="/dashboard">Go to dashboard</Link>
          </Button>
        </SignedIn>
      </div>
    </main>
  );
}
