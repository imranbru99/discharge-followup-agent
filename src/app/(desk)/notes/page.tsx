import Link from "next/link";
import { ClinicAlert, SavedNote } from "@/components/bits";
import { dischargeWhere } from "@/lib/access";
import { watchWords } from "@/lib/alert";
import { formatWhen, one } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Notes" };

export default async function NotesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const notes = await prisma.note.findMany({
    where: { discharge: dischargeWhere(user) },
    include: { author: true, discharge: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <p className="kicker">Notes</p>
      <h1>Notes on discharges</h1>
      <SavedNote flag={one(query.saved)} text="Note removed." />
      <p>
        <Link className="btn" href="/notes/new">
          Write a note
        </Link>
      </p>
      {notes.map((note) => (
        <article key={note.id} className="panel">
          <p className="muted">
            {note.discharge.wardName} · {note.author.name} · {formatWhen(note.createdAt)}
          </p>
          <p>{note.body}</p>
          <ClinicAlert show={note.alert || watchWords(note.body)} />
          <Link href={`/notes/${note.id}`}>Open</Link>
        </article>
      ))}
      {notes.length === 0 ? <p>No notes yet.</p> : null}
    </>
  );
}
