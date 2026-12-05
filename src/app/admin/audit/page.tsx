import { formatWhen } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Audit" };

export default async function AuditPage() {
  await requirePermission("audit.read");
  const rows = await prisma.auditLog.findMany({
    include: { actor: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return (
    <>
      <p className="kicker">Audit</p>
      <h1>What changed on the desk</h1>
      <table className="ledger">
        <thead>
          <tr>
            <th>When</th>
            <th>Who</th>
            <th>Action</th>
            <th>Detail</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{formatWhen(row.createdAt)}</td>
              <td>{row.actor?.email || "System"}</td>
              <td>
                {row.action}
                <div className="muted">
                  {row.entity}
                  {row.entityId ? ` ${row.entityId}` : ""}
                </div>
              </td>
              <td>{row.detail}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
