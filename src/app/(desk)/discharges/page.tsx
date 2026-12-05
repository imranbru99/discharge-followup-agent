import Link from "next/link";
import { canWriteAllDischarges, dischargeWhere } from "@/lib/access";
import { formatDay } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { itemFraction } from "@/lib/progress";
import { requireUser } from "@/server/session";

export const metadata = { title: "Discharges" };

export default async function DischargesPage() {
  const user = await requireUser();
  const rows = await prisma.discharge.findMany({
    where: dischargeWhere(user),
    include: { items: true, patient: { select: { name: true } } },
    orderBy: { dischargedOn: "desc" },
  });
  const desk = canWriteAllDischarges(user);
  return (
    <>
      <p className="kicker">Discharges</p>
      <h1>Checklists the clinic entered</h1>
      {desk ? (
        <p>
          <Link className="btn" href="/discharges/new">
            Enter a discharge
          </Link>
        </p>
      ) : null}
      <table className="ledger">
        <thead>
          <tr>
            <th>Ward</th>
            <th>Person</th>
            <th>Follow-up</th>
            <th>Pharmacy</th>
            <th>Progress</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const live = itemFraction(row.items);
            return (
              <tr key={row.id}>
                <td>
                  <Link href={`/discharges/${row.id}`}>{row.wardName}</Link>
                  <div className="muted">{row.clinicName}</div>
                </td>
                <td>{desk ? row.patient.name : "You"}</td>
                <td>{formatDay(row.followUpOn)}</td>
                <td>{row.pharmacyPickup ? "Yes" : "No"}</td>
                <td>
                  {live.label}
                  <div className="muted">
                    Stored {row.scoredDone} / {row.scoredTotal}
                  </div>
                </td>
                <td>{row.status}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {rows.length === 0 ? <p>No discharges yet.</p> : null}
    </>
  );
}
