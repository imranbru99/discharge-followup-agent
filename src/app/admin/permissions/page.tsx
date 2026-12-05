import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Permissions" };

export default async function PermissionsPage() {
  await requireDesk();
  const permissions = await prisma.permission.findMany({
    include: { roles: { include: { role: true } } },
    orderBy: { key: "asc" },
  });
  return (
    <>
      <p className="kicker">Permissions</p>
      <h1>What each key allows</h1>
      <p>users.delete and roles.write stay off the staff role. The admin role is checked in code as well.</p>
      <table className="ledger">
        <thead>
          <tr>
            <th>Key</th>
            <th>Name</th>
            <th>Roles</th>
          </tr>
        </thead>
        <tbody>
          {permissions.map((permission) => (
            <tr key={permission.id}>
              <td>{permission.key}</td>
              <td>
                {permission.name}
                <div className="muted">{permission.description}</div>
              </td>
              <td>{permission.roles.map((row) => row.role.name).join(", ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
