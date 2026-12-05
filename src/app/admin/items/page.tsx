import Link from "next/link";
import { prisma } from "@/lib/db";
import { kindLabel } from "@/lib/kinds";
import { requireDesk } from "@/server/session";

export const metadata = { title: "All items" };

export default async function AdminItemsPage() {
  await requireDesk();
  const items = await prisma.item.findMany({
    include: { discharge: { include: { patient: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return (
    <>
      <p className="kicker">Items</p>
      <h1>Checklist lines</h1>
      <table className="ledger">
        <thead>
          <tr>
            <th>Label</th>
            <th>Kind</th>
            <th>Person</th>
            <th>Done</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <Link href={`/items/${item.id}`}>{item.label}</Link>
              </td>
              <td>{kindLabel(item.kind)}</td>
              <td>{item.discharge.patient.email}</td>
              <td>{item.done ? "Done" : "Open"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
