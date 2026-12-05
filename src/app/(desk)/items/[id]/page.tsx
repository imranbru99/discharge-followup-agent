import Link from "next/link";
import { notFound } from "next/navigation";
import { ClinicAlert, ErrorNote, SavedNote } from "@/components/bits";
import { ItemKindFields } from "@/components/forms";
import { canMarkDischarge, canViewDischarge, canWriteAllDischarges } from "@/lib/access";
import { watchWords } from "@/lib/alert";
import { formatWhen, one } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { detailText, kindLabel } from "@/lib/kinds";
import { deleteItem, saveItemNote, toggleItem, updateItem } from "@/server/discharge-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Item" };

export default async function ItemPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const item = await prisma.item.findUnique({
    where: { id },
    include: { discharge: { include: { patient: true } } },
  });
  if (!item || !canViewDischarge(user, item.discharge.patientId)) notFound();
  const desk = canWriteAllDischarges(user);
  const canMark = canMarkDischarge(user, item.discharge.patientId);
  const open = item.discharge.status === "open";
  return (
    <>
      <p className="kicker">{kindLabel(item.kind)}</p>
      <h1>{item.label}</h1>
      <SavedNote flag={one(query.saved)} text="Line saved." />
      <ErrorNote text={one(query.error) === "last" ? "Keep at least one line on the discharge." : one(query.error) === "label" ? "Check the label and detail." : ""} />
      <p>{detailText(item.kind, item.detail)}</p>
      <p className="muted">
        {item.done ? "Done" : "Open"}
        {item.doneAt ? ` · ${formatWhen(item.doneAt)}` : ""} ·{" "}
        <Link href={`/discharges/${item.dischargeId}`}>{item.discharge.wardName}</Link>
      </p>
      <ClinicAlert show={watchWords(item.detail) || watchWords(item.itemNote)} />
      {canMark && open ? (
        <form action={toggleItem}>
          <input type="hidden" name="itemId" value={item.id} />
          <input type="hidden" name="back" value={`/items/${item.id}`} />
          <button className="btn" type="submit">
            {item.done ? "Mark not done" : "Mark done"}
          </button>
        </form>
      ) : null}
      {canMark && open ? (
        <form className="panel" action={saveItemNote} style={{ marginTop: "1rem" }}>
          <h2>Note on this line</h2>
          <input type="hidden" name="itemId" value={item.id} />
          <textarea name="itemNote" defaultValue={item.itemNote} maxLength={500} />
          <button className="btn" type="submit">
            Save note
          </button>
        </form>
      ) : (
        item.itemNote ? <p>{item.itemNote}</p> : null
      )}
      {desk && open ? (
        <form className="panel" action={updateItem} style={{ marginTop: "1rem" }}>
          <h2>Edit the clinic line</h2>
          <input type="hidden" name="itemId" value={item.id} />
          <ItemKindFields kind={item.kind} label={item.label} detail={item.detail} />
          <button className="btn" type="submit">
            Save line
          </button>
        </form>
      ) : null}
      {desk ? (
        <form action={deleteItem} style={{ marginTop: "1rem" }}>
          <input type="hidden" name="itemId" value={item.id} />
          <button className="btn btn-bad" type="submit">
            Remove line
          </button>
        </form>
      ) : null}
    </>
  );
}
