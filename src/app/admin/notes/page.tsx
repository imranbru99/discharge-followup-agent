import Link from "next/link";
import { ClinicAlert } from "@/components/bits";
import { watchWords } from "@/lib/alert";
import { formatWhen } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata = { title: "All notes" };

export default async function AdminNotesPage() {
  await requireDesk();
  const notes = await prisma.note.findMany({
    include: { author: true, discharge: { include: { patient: true } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <p className="kicker">Notes</p>
      <h1>Notes across discharges</h1>
      {notes.map((note) => (
        <article key={note.id} className="panel">
          <p className="muted">
            {note.discharge.patient.email} · {note.author.name} · {formatWhen(note.createdAt)}
          </p>
          <p>{note.body}</p>
          <ClinicAlert show={note.alert || watchWords(note.body)} />
          <Link href={`/notes/${note.id}`}>Open</Link>
        </article>
      ))}
    </>
  );
}
