import Link from "next/link";
import { notFound } from "next/navigation";
import { ClinicAlert, ErrorNote, Fraction, ProgressBar, SavedNote, StandingLine } from "@/components/bits";
import { ItemKindFields } from "@/components/forms";
import { ItemList } from "@/components/item-list";
import { PrintButton } from "@/components/print-button";
import { canMarkDischarge, canViewDischarge, canWriteAllDischarges } from "@/lib/access";
import { watchWords } from "@/lib/alert";
import { formatDay, formatWhen, isoDate, one } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { detailText } from "@/lib/kinds";
import { itemFraction } from "@/lib/progress";
import { addItem, addQuestions } from "@/server/discharge-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Discharge" };

const errors: Record<string, string> = {
  closed: "This discharge is closed. Lines stay as they were.",
  question: "Write at least one question.",
  item: "Check the line, label, and detail.",
};

export default async function DischargePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const row = await prisma.discharge.findUnique({
    where: { id },
    include: {
      items: { orderBy: { sortOrder: "asc" } },
      notes: { include: { author: true }, orderBy: { createdAt: "desc" } },
      patient: true,
      enteredBy: true,
    },
  });
  if (!row || !canViewDischarge(user, row.patientId)) notFound();
  const live = itemFraction(row.items);
  const desk = canWriteAllDischarges(user);
  const canMark = canMarkDischarge(user, row.patientId);
  const alert =
    row.notes.some((note) => note.alert || watchWords(note.body)) ||
    row.items.some((item) => watchWords(item.detail) || watchWords(item.itemNote));

  return (
    <>
      <p className="kicker">
        {row.clinicName} · left {formatDay(row.dischargedOn)}
      </p>
      <h1>{row.wardName}</h1>
      <SavedNote flag={one(query.saved)} text="Discharge saved." />
      <ErrorNote text={errors[one(query.error)] || ""} />
      <StandingLine />
      <div className="row-actions no-print">
        <PrintButton />
        {desk ? (
          <Link className="btn btn-ghost" href={`/discharges/${row.id}/edit`}>
            Edit header
          </Link>
        ) : null}
      </div>
      <Fraction done={live.done} total={live.total} />
      <ProgressBar done={live.done} total={live.total} />
      <p>
        Stored score {row.scoredDone} / {row.scoredTotal}
        {row.scoredAt ? ` · ${formatWhen(row.scoredAt)}` : ""}. Pharmacy pickup: {row.pharmacyPickup ? "yes" : "no"}.
        Follow-up {formatDay(row.followUpOn)}. Status {row.status}.
        {desk ? ` Entered for ${row.patient.name}.` : ""}
        {row.enteredBy ? ` Entered by ${row.enteredBy.name}.` : ""}
      </p>
      <ClinicAlert show={alert} />
      <h2>Checklist</h2>
      <ItemList items={row.items} back={`/discharges/${row.id}`} locked={row.status !== "open" || !canMark} />
      <ul>
        {row.items.map((item) => (
          <li key={item.id}>
            <Link href={`/items/${item.id}`}>{detailText(item.kind, item.detail)}</Link>
          </li>
        ))}
      </ul>
      {row.status === "open" && canMark ? (
        <form className="panel" action={addQuestions}>
          <h2>Add a question for the next visit</h2>
          <input type="hidden" name="dischargeId" value={row.id} />
          <label>
            One question on each line
            <textarea name="questions" required minLength={2} />
          </label>
          <button className="btn" type="submit">
            Add questions
          </button>
        </form>
      ) : null}
      {desk && row.status === "open" ? (
        <form className="panel" action={addItem} style={{ marginTop: "1rem" }}>
          <h2>Add a clinic line</h2>
          <input type="hidden" name="dischargeId" value={row.id} />
          <ItemKindFields detail={isoDate(row.followUpOn)} />
          <button className="btn" type="submit">
            Add line
          </button>
        </form>
      ) : null}
      <h2>Notes</h2>
      {row.notes.length === 0 ? <p>No notes yet.</p> : null}
      {row.notes.map((note) => (
        <article key={note.id} className="panel">
          <p className="muted">
            {note.author.name} · {formatWhen(note.createdAt)}
          </p>
          <p>{note.body}</p>
          <ClinicAlert show={note.alert || watchWords(note.body)} />
          <Link href={`/notes/${note.id}`}>Open note</Link>
        </article>
      ))}
      {canMark && row.status === "open" ? (
        <p>
          <Link className="btn" href={`/notes/new?discharge=${row.id}`}>
            Write a note
          </Link>
        </p>
      ) : null}
    </>
  );
}
