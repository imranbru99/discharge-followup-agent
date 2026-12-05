import Link from "next/link";
import { notFound } from "next/navigation";
import { ClinicAlert } from "@/components/bits";
import { NoteForm } from "@/components/forms";
import { canMarkDischarge, canViewDischarge, canWriteAllDischarges } from "@/lib/access";
import { watchWords } from "@/lib/alert";
import { formatWhen } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { deleteNote } from "@/server/discharge-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Note" };

export default async function NotePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const note = await prisma.note.findUnique({
    where: { id },
    include: { author: true, discharge: true },
  });
  if (!note || !canViewDischarge(user, note.discharge.patientId)) notFound();
  const canEdit =
    note.discharge.status === "open" &&
    canMarkDischarge(user, note.discharge.patientId) &&
    (note.authorId === user.id || canWriteAllDischarges(user));
  return (
    <>
      <p className="kicker">{note.discharge.wardName}</p>
      <h1>Discharge note</h1>
      <p className="muted">
        {note.author.name} · {formatWhen(note.createdAt)} · <Link href={`/discharges/${note.dischargeId}`}>Open discharge</Link>
      </p>
      <ClinicAlert show={note.alert || watchWords(note.body)} />
      {canEdit ? (
        <div className="panel">
          <NoteForm
            id={note.id}
            dischargeId={note.dischargeId}
            body={note.body}
            discharges={[{ id: note.dischargeId, label: `${note.discharge.wardName} · ${note.discharge.clinicName}` }]}
          />
        </div>
      ) : (
        <p>{note.body}</p>
      )}
      {canEdit ? (
        <form action={deleteNote} style={{ marginTop: "1rem" }}>
          <input type="hidden" name="id" value={note.id} />
          <button className="btn btn-bad" type="submit">
            Delete note
          </button>
        </form>
      ) : null}
    </>
  );
}
