import Link from "next/link";
import { formatDay } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { itemFraction } from "@/lib/progress";
import { requireDesk } from "@/server/session";

export const metadata = { title: "All discharges" };

export default async function AdminDischargesPage() {
  await requireDesk();
  const rows = await prisma.discharge.findMany({
    include: { items: true, patient: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <p className="kicker">Discharges</p>
      <h1>Every discharge on this install</h1>
      <p>
        <Link className="btn" href="/discharges/new">
          Enter a discharge
        </Link>
      </p>
      <table className="ledger">
        <thead>
          <tr>
            <th>Ward</th>
            <th>Person</th>
            <th>Follow-up</th>
            <th>Pharmacy</th>
            <th>Progress</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link href={`/admin/discharges/${row.id}`}>{row.wardName}</Link>
              </td>
              <td>{row.patient.email}</td>
              <td>{formatDay(row.followUpOn)}</td>
              <td>{row.pharmacyPickup ? "Yes" : "No"}</td>
              <td>{itemFraction(row.items).label}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
