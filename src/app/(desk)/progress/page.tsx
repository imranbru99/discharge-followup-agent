import Link from "next/link";
import { Fraction, ProgressBar } from "@/components/bits";
import { dischargeWhere } from "@/lib/access";
import { formatDay, formatWhen } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { itemFraction } from "@/lib/progress";
import { listEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Progress" };

export default async function ProgressPage() {
  const user = await requireUser();
  const [rows, enabled] = await Promise.all([
    prisma.discharge.findMany({
      where: dischargeWhere(user),
      include: { items: true, patient: true },
      orderBy: { followUpOn: "asc" },
    }),
    listEnabled(),
  ]);
  const totals = rows.reduce(
    (sum, row) => {
      const live = itemFraction(row.items);
      return { done: sum.done + live.done, total: sum.total + live.total };
    },
    { done: 0, total: 0 },
  );
  return (
    <>
      <p className="kicker">Progress</p>
      <h1>Items done / items</h1>
      <Fraction done={totals.done} total={totals.total} />
      <ProgressBar done={totals.done} total={totals.total} />
      <p>
        listEnabled is {enabled ? "on" : "off"}. DISCHARGE_PROGRESS stores the live fraction only while the flag is on.
      </p>
      <table className="ledger">
        <thead>
          <tr>
            <th>Ward</th>
            <th>Follow-up</th>
            <th>Live</th>
            <th>Stored</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const live = itemFraction(row.items);
            return (
              <tr key={row.id}>
                <td>
                  <Link href={`/discharges/${row.id}`}>{row.wardName}</Link>
                </td>
                <td>{formatDay(row.followUpOn)}</td>
                <td>{live.label}</td>
                <td>
                  {row.scoredDone} / {row.scoredTotal}
                  <div className="muted">{row.scoredAt ? formatWhen(row.scoredAt) : "Not stored yet"}</div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
