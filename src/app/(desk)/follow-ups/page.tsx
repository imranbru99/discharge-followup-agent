import Link from "next/link";
import { dischargeWhere } from "@/lib/access";
import { daysUntil, formatDay } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Follow-up dates" };

export default async function FollowUpsPage() {
  const user = await requireUser();
  const rows = await prisma.discharge.findMany({
    where: dischargeWhere(user),
    include: { items: { where: { kind: "follow_up" } }, patient: true },
    orderBy: { followUpOn: "asc" },
  });
  return (
    <>
      <p className="kicker">Follow-up</p>
      <h1>Dates the clinic already set</h1>
      <table className="ledger">
        <thead>
          <tr>
            <th>Date</th>
            <th>Ward</th>
            <th>Line</th>
            <th>Days</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{formatDay(row.followUpOn)}</td>
              <td>
                <Link href={`/discharges/${row.id}`}>{row.wardName}</Link>
              </td>
              <td>{row.items[0] ? (row.items[0].done ? "Done" : "Open") : "Missing"}</td>
              <td>{daysUntil(row.followUpOn)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
