import Link from "next/link";
import { dischargeWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Pharmacy pickup" };

export default async function PharmacyPage() {
  const user = await requireUser();
  const rows = await prisma.discharge.findMany({
    where: dischargeWhere(user),
    include: { items: { where: { kind: "pharmacy" } } },
    orderBy: { dischargedOn: "desc" },
  });
  return (
    <>
      <p className="kicker">Pharmacy</p>
      <h1>Pickup yes or no</h1>
      <p>The answer is the one the clinic entered. This page does not name a medicine.</p>
      <table className="ledger">
        <thead>
          <tr>
            <th>Ward</th>
            <th>Pickup</th>
            <th>Line</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link href={`/discharges/${row.id}`}>{row.wardName}</Link>
              </td>
              <td>{row.pharmacyPickup ? "Yes" : "No"}</td>
              <td>
                {row.items[0] ? (
                  <Link href={`/items/${row.items[0].id}`}>{row.items[0].done ? "Done" : "Open"}</Link>
                ) : (
                  "Missing"
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
