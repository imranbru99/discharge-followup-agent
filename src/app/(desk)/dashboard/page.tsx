import Link from "next/link";
import { ClinicAlert, Fraction, ProgressBar, StandingLine } from "@/components/bits";
import { ItemList } from "@/components/item-list";
import { canWriteAllDischarges, dischargeWhere } from "@/lib/access";
import { watchWords } from "@/lib/alert";
import { daysUntil, formatDay } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { itemFraction } from "@/lib/progress";
import { requireUser } from "@/server/session";

export const metadata = { title: "Ward desk" };

export default async function DashboardPage() {
  const user = await requireUser();
  const discharges = await prisma.discharge.findMany({
    where: dischargeWhere(user),
    include: {
      items: { orderBy: { sortOrder: "asc" } },
      notes: true,
      patient: { select: { name: true } },
    },
    orderBy: { followUpOn: "asc" },
  });
  const open = discharges.filter((row) => row.status === "open");
  const desk = canWriteAllDischarges(user);

  return (
    <>
      <p className="kicker">Ward desk</p>
      <h1>{desk ? "Discharges on the desk" : "Your discharge checklist"}</h1>
      <StandingLine />
      {open.length === 0 ? (
        <div className="panel">
          <h2>No open discharge</h2>
          <p>
            {desk
              ? "Enter the ward, the follow-up date, and pharmacy pickup yes or no."
              : "When the clinic enters a checklist, the lines show up here."}
          </p>
          {desk ? (
            <Link className="btn" href="/discharges/new">
              Enter a discharge
            </Link>
          ) : null}
        </div>
      ) : (
        <div className="fields">
          {open.map((row) => {
            const fraction = itemFraction(row.items);
            const alert =
              row.notes.some((note) => note.alert || watchWords(note.body)) ||
              row.items.some((item) => watchWords(item.detail) || watchWords(item.itemNote));
            const until = daysUntil(row.followUpOn);
            return (
              <article key={row.id} className="sheet">
                <p className="kicker">
                  {row.wardName} · {row.clinicName}
                  {desk ? ` · ${row.patient.name}` : ""}
                </p>
                <h2>Follow-up {formatDay(row.followUpOn)}</h2>
                <p className="muted">
                  {until === 0 ? "Follow-up is today." : until > 0 ? `${until} days until the follow-up date.` : `${Math.abs(until)} days after the follow-up date.`}{" "}
                  Pharmacy pickup: {row.pharmacyPickup ? "yes" : "no"}.
                </p>
                <Fraction done={fraction.done} total={fraction.total} />
                <ProgressBar done={fraction.done} total={fraction.total} />
                <ClinicAlert show={alert} />
                <ItemList items={row.items} back="/dashboard" locked={false} />
                <p>
                  <Link href={`/discharges/${row.id}`}>Open the full discharge</Link>
                </p>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
