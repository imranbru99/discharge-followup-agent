import Link from "next/link";
import { formatWhen } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { itemFraction } from "@/lib/progress";
import { can } from "@/lib/permissions";
import { enqueueDischargeScore } from "@/server/discharge-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Scores" };

export default async function AdminProgressPage() {
  const actor = await requirePermission("jobs.read");
  const rows = await prisma.discharge.findMany({
    include: { items: true, patient: true },
    orderBy: { followUpOn: "asc" },
  });
  return (
    <>
      <p className="kicker">Scores</p>
      <h1>Live items and stored scores</h1>
      <table className="ledger">
        <thead>
          <tr>
            <th>Ward</th>
            <th>Person</th>
            <th>Live</th>
            <th>Stored</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const live = itemFraction(row.items);
            return (
              <tr key={row.id}>
                <td>
                  <Link href={`/admin/discharges/${row.id}`}>{row.wardName}</Link>
                </td>
                <td>{row.patient.name}</td>
                <td>{live.label}</td>
                <td>
                  {row.scoredDone} / {row.scoredTotal}
                  <div className="muted">{row.scoredAt ? formatWhen(row.scoredAt) : "Not stored"}</div>
                </td>
                <td>
                  {can(actor, "jobs.process") ? (
                    <form action={enqueueDischargeScore}>
                      <input type="hidden" name="dischargeId" value={row.id} />
                      <button className="btn" type="submit">
                        Queue score
                      </button>
                    </form>
                  ) : null}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
