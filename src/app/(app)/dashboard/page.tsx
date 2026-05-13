import { auth, currentUser } from "@clerk/nextjs/server";
import { UserButton } from "@clerk/nextjs";
import { eq, desc } from "drizzle-orm";
import { db } from "@/db";
import { notes } from "@/db/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NotesForm } from "./notes-form";

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) return null;

  const user = await currentUser();
  const rows = await db
    .select()
    .from(notes)
    .where(eq(notes.userId, userId))
    .orderBy(desc(notes.createdAt));

  return (
    <main className="container max-w-2xl py-10">
      <header className="flex items-center justify-between pb-8">
        <div>
          <h1 className="text-2xl font-semibold">
            Hey {user?.firstName ?? "there"}.
          </h1>
          <p className="text-sm text-muted-foreground">
            Your notes. Only you can see these.
          </p>
        </div>
        <UserButton afterSignOutUrl="/" />
      </header>

      <NotesForm />

      <section className="mt-8 space-y-3">
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No notes yet. Add one above.</p>
        ) : (
          rows.map((note) => (
            <Card key={note.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-normal text-muted-foreground">
                  {new Date(note.createdAt).toLocaleString()}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 text-sm whitespace-pre-wrap">
                {note.body}
              </CardContent>
            </Card>
          ))
        )}
      </section>
    </main>
  );
}
