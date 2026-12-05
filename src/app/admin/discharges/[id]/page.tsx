import Link from "next/link";
import { notFound } from "next/navigation";
import { ClinicAlert, Fraction } from "@/components/bits";
import { watchWords } from "@/lib/alert";
import { formatDay } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { detailText } from "@/lib/kinds";
import { itemFraction } from "@/lib/progress";
import { enqueueDischargeScore } from "@/server/discharge-actions";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Discharge record" };

export default async function AdminDischargePage({ params }: { params: Promise<{ id: string }> }) {
  await requireDesk();
  const { id } = await params;
  const row = await prisma.discharge.findUnique({
    where: { id },
    include: { items: { orderBy: { sortOrder: "asc" } }, notes: true, patient: true },
  });
  if (!row) notFound();
  const live = itemFraction(row.items);
  const alert = row.notes.some((note) => note.alert || watchWords(note.body));
  return (
    <>
      <p className="kicker">{row.patient.email}</p>
      <h1>{row.wardName}</h1>
      <p>
        {row.clinicName}. Left {formatDay(row.dischargedOn)}. Follow-up {formatDay(row.followUpOn)}. Pharmacy pickup:{" "}
        {row.pharmacyPickup ? "yes" : "no"}. Status {row.status}.
      </p>
      <Fraction done={live.done} total={live.total} />
      <p>
        Stored {row.scoredDone} / {row.scoredTotal}.
      </p>
      <ClinicAlert show={alert} />
      <ul>
        {row.items.map((item) => (
          <li key={item.id}>
            {item.done ? "Done" : "Open"} · {detailText(item.kind, item.detail)}
          </li>
        ))}
      </ul>
      <div className="row-actions">
        <Link className="btn" href={`/discharges/${row.id}`}>
          Open on the desk
        </Link>
        <form action={enqueueDischargeScore}>
          <input type="hidden" name="dischargeId" value={row.id} />
          <button className="btn btn-ghost" type="submit">
            Queue DISCHARGE_PROGRESS
          </button>
        </form>
      </div>
    </>
  );
}
