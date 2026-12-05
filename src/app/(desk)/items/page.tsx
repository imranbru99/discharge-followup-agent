import Link from "next/link";
import { dischargeWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { detailText, kindLabel } from "@/lib/kinds";
import { requireUser } from "@/server/session";

export const metadata = { title: "Items" };

export default async function ItemsPage() {
  const user = await requireUser();
  const items = await prisma.item.findMany({
    where: { discharge: dischargeWhere(user) },
    include: { discharge: { include: { patient: true } } },
    orderBy: [{ done: "asc" }, { sortOrder: "asc" }],
  });
  return (
    <>
      <p className="kicker">Items</p>
      <h1>Every checklist line</h1>
      <table className="ledger">
        <thead>
          <tr>
            <th>Line</th>
            <th>Kind</th>
            <th>Ward</th>
            <th>Done</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <Link href={`/items/${item.id}`}>{item.label}</Link>
                <div className="muted">{detailText(item.kind, item.detail)}</div>
              </td>
              <td>{kindLabel(item.kind)}</td>
              <td>
                <Link href={`/discharges/${item.dischargeId}`}>{item.discharge.wardName}</Link>
              </td>
              <td>{item.done ? "Done" : "Open"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
