import Link from "next/link";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Roles" };

export default async function RolesPage() {
  const actor = await requireDesk();
  const roles = await prisma.role.findMany({
    include: { _count: { select: { users: true, permissions: true } } },
    orderBy: { name: "asc" },
  });
  const canEdit = can(actor, "roles.write");
  return (
    <>
      <p className="kicker">Roles</p>
      <h1>Admin, staff, and the person discharged</h1>
      {!canEdit ? <p>Staff can read roles. Staff cannot edit roles.</p> : null}
      <table className="ledger">
        <thead>
          <tr>
            <th>Role</th>
            <th>People</th>
            <th>Permissions</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {roles.map((role) => (
            <tr key={role.id}>
              <td>
                <strong>{role.name}</strong>
                <div className="muted">{role.description}</div>
              </td>
              <td>{role._count.users}</td>
              <td>{role._count.permissions}</td>
              <td>
                {canEdit ? <Link href={`/admin/roles/${role.id}`}>Edit</Link> : <span className="muted">View only</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
